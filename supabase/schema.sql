-- ============================================================================
-- Where Did I Park? (Design Thinking Project P07 - INT335)
-- Supabase PostgreSQL Schema, RLS Policies, Triggers, and Storage Setup
-- ============================================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. USERS TABLE (Application Profile linked to auth.users)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  profile_image TEXT,
  preferred_vehicle_id UUID,
  notification_preferences JSONB NOT NULL DEFAULT '{"parkingReminders": true, "soundAlerts": false, "reminderLeadMinutes": 15}'::jsonb,
  privacy_settings JSONB NOT NULL DEFAULT '{"defaultShareHours": 4, "saveGpsHistory": true}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. VEHICLES TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('Two Wheeler', 'Four Wheeler', 'Other')),
  vehicle_name TEXT,
  registration_number TEXT,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Link preferred_vehicle_id safely after vehicles exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_users_preferred_vehicle'
  ) THEN
    ALTER TABLE public.users
      ADD CONSTRAINT fk_users_preferred_vehicle
      FOREIGN KEY (preferred_vehicle_id)
      REFERENCES public.vehicles(id)
      ON DELETE SET NULL;
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 3. PARKING SESSIONS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.parking_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('Two Wheeler', 'Four Wheeler', 'Other')),
  vehicle_name TEXT,
  registration_number TEXT,
  parking_location_name TEXT NOT NULL,
  building_name TEXT,
  floor_number TEXT,
  parking_zone TEXT,
  row_number TEXT,
  slot_number TEXT,
  landmark TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  photo_url TEXT,
  notes TEXT,
  parking_status TEXT NOT NULL DEFAULT 'active' CHECK (parking_status IN ('active', 'completed')),
  reminder_at TIMESTAMPTZ,
  share_token TEXT UNIQUE,
  share_expires_at TIMESTAMPTZ,
  parked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enforce at most ONE active parking session per user
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_active_session_per_user
  ON public.parking_sessions (user_id)
  WHERE (parking_status = 'active');

CREATE INDEX IF NOT EXISTS idx_parking_sessions_user_parked
  ON public.parking_sessions (user_id, parked_at DESC);

CREATE INDEX IF NOT EXISTS idx_vehicles_user
  ON public.vehicles (user_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_sessions ENABLE ROW LEVEL SECURITY;

-- Users policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
CREATE POLICY "Users can view own profile"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.users;
CREATE POLICY "Users can insert own profile"
  ON public.users FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can delete own profile" ON public.users;
CREATE POLICY "Users can delete own profile"
  ON public.users FOR DELETE
  USING (auth.uid() = id);

-- Vehicles policies
DROP POLICY IF EXISTS "Users can manage own vehicles" ON public.vehicles;
CREATE POLICY "Users can manage own vehicles"
  ON public.vehicles FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Parking sessions policies
DROP POLICY IF EXISTS "Users can manage own parking sessions" ON public.parking_sessions;
CREATE POLICY "Users can manage own parking sessions"
  ON public.parking_sessions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Public read access ONLY for valid unexpired share links via RPC (safer than wide SELECT)
CREATE OR REPLACE FUNCTION public.get_shared_parking_session(p_token TEXT)
RETURNS TABLE (
  id UUID,
  parking_location_name TEXT,
  building_name TEXT,
  floor_number TEXT,
  parking_zone TEXT,
  row_number TEXT,
  slot_number TEXT,
  landmark TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  vehicle_type TEXT,
  vehicle_name TEXT,
  photo_url TEXT,
  notes TEXT,
  parking_status TEXT,
  parked_at TIMESTAMPTZ,
  share_expires_at TIMESTAMPTZ
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    ps.id,
    ps.parking_location_name,
    ps.building_name,
    ps.floor_number,
    ps.parking_zone,
    ps.row_number,
    ps.slot_number,
    ps.landmark,
    ps.latitude,
    ps.longitude,
    ps.vehicle_type,
    ps.vehicle_name,
    ps.photo_url,
    ps.notes,
    ps.parking_status,
    ps.parked_at,
    ps.share_expires_at
  FROM public.parking_sessions ps
  WHERE ps.share_token = p_token
    AND (ps.share_expires_at IS NULL OR ps.share_expires_at > NOW())
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_shared_parking_session(TEXT) TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. AUTO-CREATE USER PROFILE TRIGGER ON SIGNUP
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, full_name, email, profile_image)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.email, ''),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 6. SUPABASE STORAGE BUCKET & POLICIES
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('parking-photos', 'parking-photos', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read parking photos" ON storage.objects;
CREATE POLICY "Public read parking photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'parking-photos');

DROP POLICY IF EXISTS "Authenticated users can upload own parking photos" ON storage.objects;
CREATE POLICY "Authenticated users can upload own parking photos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'parking-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can update own parking photos" ON storage.objects;
CREATE POLICY "Users can update own parking photos"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'parking-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can delete own parking photos" ON storage.objects;
CREATE POLICY "Users can delete own parking photos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'parking-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
