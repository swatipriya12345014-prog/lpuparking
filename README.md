# Where Did I Park?

> **Park Smart. Remember Easy. Find Faster.**
>
> **Design Thinking Project (P07 – Where Did I Park?) • INT335**

A full-stack, responsive Smart Parking Assistance web application designed for students, university staff, campus visitors, and daily commuters. It combines **Google Maps Platform** outdoor coordinates and walking routes with structured **indoor floor, zone, row, slot, landmark, QR zone tags, and parking photo reminders** so drivers can save their parking spot in seconds and find their vehicle effortlessly—even inside underground basements where GPS is unreliable.

---

## Features

- **Landing Page (`/`)**: Hero showcase with smartphone parking illustration, live Google Maps marker preview, 6 core feature cards, 4-step workflow, benefits, clearly labelled demo testimonials, FAQ accordion, and footer.
- **About Project (`/about`)**: Complete Design Thinking (INT335) breakdown—Problem, Solution, Objectives, and Empathize-Define-Ideate-Prototype-Test methodology.
- **Authentication (`/login`, `/signup`)**: Email & password login/signup, Remember Me, Forgot Password modal, password visibility toggle, accessible validation, Google OAuth (when configured in Supabase), and instant Demo Account sign-in when unconfigured.
- **Dashboard (`/dashboard`)**: Live stats (Active Parking, Total Sessions, Saved Locations, Recent Activity), current parking card or empty state, interactive map preview, recent history, and quick actions.
- **Save Parking (`/save-parking`)**: Vehicle selection (saved vehicles or custom), indoor slot fields (building, floor, zone, row, slot, landmark), QR zone scanner/manual payload, Google Maps click-to-pin + Places search + browser Geolocation, manual coordinates fallback, photo upload, parking reminder timer, and confirmation summary screen.
- **My Parking (`/my-parking`)**: Prominent active session card, search & filter (by vehicle type, date, newest/oldest), View Details modal with map preview, Edit modal, Delete confirmation dialog, and temporary revocable Share Link.
- **Find My Vehicle (`/find-vehicle`)**: Live Google Map showing parked vehicle pin + user location + walking route, Google Maps turn-by-turn link, step-by-step indoor directions, saved photograph, and **"I Found My Vehicle"** completion workflow.
- **Parking History (`/history`)**: Archived completed sessions with duration calculation, search/filters, detail modal, and delete confirmation.
- **Profile & Settings (`/profile`, `/settings`)**: Profile photo upload, multiple vehicles management, 3-state theme preference (System / Light / Dark), notification preferences, location permissions status, privacy settings, and account deletion.
- **PWA Support**: Web manifest (`public/manifest.webmanifest`) and service worker (`public/sw.js`).

---

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Lucide React, React Router v6
- **Backend**: Node.js, Express.js REST API, Multer
- **Database, Auth & Storage**: Supabase PostgreSQL (with Row Level Security), Supabase Auth, Supabase Storage (plus full Demo Mode backed by Express file persistence when Supabase keys are not set)
- **Maps**: Google Maps Platform (Maps JavaScript API, Places API, DirectionsService, Geocoder) with graceful fallback when `VITE_GOOGLE_MAPS_API_KEY` is unconfigured

---

## Quick Start (Demo Mode)

Demo Mode runs out-of-the-box without requiring external credentials, persisting data locally via the Express server (`server/data/demo-runtime.json` and `server/uploads/`).

```bash
# 1. Install dependencies
npm install

# 2. Run both Express API (port 5001) and Vite frontend (port 5173)
npm run dev
```

Open `http://localhost:5173` and click **Login → Continue with Demo Account** (or create a new demo account via `/signup`).

---

## Configuring Supabase & Google Maps Platform

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

### 1. Google Maps Platform

1. Create a Google Cloud project and enable:
   - **Maps JavaScript API**
   - **Places API (New)** / Places API
   - **Directions API**
   - **Geocoding API**
2. Create an HTTP-referrer restricted browser API key.
3. Add it to `.env`:
   ```env
   VITE_GOOGLE_MAPS_API_KEY=YOUR_RESTRICTED_API_KEY
   ```

### 2. Supabase (PostgreSQL, Auth & Storage)

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in Supabase and run the entire script in [`supabase/schema.sql`](supabase/schema.sql). This creates:
   - `public.users`, `public.vehicles`, `public.parking_sessions`
   - Unique active-session constraint per user
   - Row Level Security (RLS) policies
   - `handle_new_user()` trigger on `auth.users`
   - `get_shared_parking_session(p_token)` RPC for revocable share links
   - `parking-photos` storage bucket and policies
3. (Optional) Enable Google OAuth under **Authentication → Providers → Google** in Supabase.
4. Set your keys in `.env` (never expose `SUPABASE_SERVICE_ROLE_KEY` in `VITE_*` variables):
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-anon-key
   ```

---

## Build & Production

```bash
# Type-check both frontend and backend
npm run typecheck

# Build client (dist/) and server (dist-server/)
npm run build

# Start production Express server (serves API + dist/)
npm start
```
