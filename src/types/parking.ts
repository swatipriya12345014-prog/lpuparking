export type VehicleType = 'Two Wheeler' | 'Four Wheeler' | 'Other';

export type ParkingStatus = 'active' | 'completed';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface NotificationPreferences {
  parkingReminders: boolean;
  soundAlerts: boolean;
  reminderLeadMinutes: number;
}

export interface PrivacySettings {
  defaultShareHours: number;
  saveGpsHistory: boolean;
}

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  profile_image: string | null;
  preferred_vehicle_id: string | null;
  notification_preferences: NotificationPreferences;
  privacy_settings: PrivacySettings;
  created_at: string;
}

export interface Vehicle {
  id: string;
  user_id: string;
  vehicle_type: VehicleType;
  vehicle_name: string | null;
  registration_number: string | null;
  is_default: boolean;
  created_at: string;
}

export interface ParkingSession {
  id: string;
  user_id: string;
  vehicle_id: string | null;
  vehicle_type: VehicleType;
  vehicle_name: string | null;
  registration_number: string | null;
  parking_location_name: string;
  building_name: string | null;
  floor_number: string | null;
  parking_zone: string | null;
  row_number: string | null;
  slot_number: string | null;
  landmark: string | null;
  latitude: number | null;
  longitude: number | null;
  photo_url: string | null;
  notes: string | null;
  parking_status: ParkingStatus;
  reminder_at: string | null;
  share_token: string | null;
  share_expires_at: string | null;
  parked_at: string;
  completed_at: string | null;
  created_at: string;
}

export interface SaveParkingPayload {
  vehicle_id?: string | null;
  vehicle_type: VehicleType;
  vehicle_name?: string | null;
  registration_number?: string | null;
  parking_location_name: string;
  building_name?: string | null;
  floor_number?: string | null;
  parking_zone?: string | null;
  row_number?: string | null;
  slot_number?: string | null;
  landmark?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  photo_url?: string | null;
  notes?: string | null;
  reminder_at?: string | null;
  parked_at?: string;
  complete_existing_active?: boolean;
}

export interface AppRuntimeConfig {
  mode: 'supabase' | 'demo';
  supabaseConfigured: boolean;
  googleOAuthConfigured: boolean;
  googleMapsConfigured: boolean;
}
