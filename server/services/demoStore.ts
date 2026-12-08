import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DATA_DIR, SEED_DIR } from '../config.js';
import type { ParkingSession, UserProfile, Vehicle } from '../types.js';

interface DemoDatabase {
  users: (UserProfile & { password_hash?: string })[];
  vehicles: Vehicle[];
  parking_sessions: ParkingSession[];
}

const SEED_FILE = path.join(SEED_DIR, 'demo-seed.json');
const RUNTIME_FILE = path.join(DATA_DIR, 'demo-runtime.json');

const FALLBACK_SEED: DemoDatabase = {
  users: [
    {
      id: 'demo-user-001',
      full_name: 'Aarav Sharma',
      email: 'demo@wheredidipark.app',
      profile_image: null,
      preferred_vehicle_id: 'veh-demo-001',
      notification_preferences: {
        parkingReminders: true,
        soundAlerts: false,
        reminderLeadMinutes: 15,
      },
      privacy_settings: {
        defaultShareHours: 4,
        saveGpsHistory: true,
      },
      created_at: '2026-10-01T08:00:00.000Z',
    },
  ],
  vehicles: [
    {
      id: 'veh-demo-001',
      user_id: 'demo-user-001',
      vehicle_type: 'Four Wheeler',
      vehicle_name: 'Honda City i-VTEC (Silver)',
      registration_number: 'PB-08-EQ-4291',
      is_default: true,
      created_at: '2026-10-01T08:05:00.000Z',
    },
    {
      id: 'veh-demo-002',
      user_id: 'demo-user-001',
      vehicle_type: 'Two Wheeler',
      vehicle_name: 'TVS Jupiter 125 (Blue)',
      registration_number: 'PB-08-DR-1184',
      is_default: false,
      created_at: '2026-10-03T09:15:00.000Z',
    },
  ],
  parking_sessions: [
    {
      id: 'sess-demo-active',
      user_id: 'demo-user-001',
      vehicle_id: 'veh-demo-001',
      vehicle_type: 'Four Wheeler',
      vehicle_name: 'Honda City i-VTEC (Silver)',
      registration_number: 'PB-08-EQ-4291',
      parking_location_name: 'Campus Central Block 34 Parking',
      building_name: 'Academic Block 34 — Basement Deck',
      floor_number: 'B1',
      parking_zone: 'Zone B (Staff & Student)',
      row_number: 'Row 04',
      slot_number: 'B1-42',
      landmark: 'Near Pillar P12 & North Elevator Lobby',
      latitude: 31.2554,
      longitude: 75.7049,
      photo_url: null,
      notes: '[Demo Session] Parked opposite the EV charging pillar. Exit stairs are 20m left.',
      parking_status: 'active',
      reminder_at: null,
      share_token: null,
      share_expires_at: null,
      parked_at: '2026-12-08T13:15:00.000Z',
      completed_at: null,
      created_at: '2026-12-08T13:15:00.000Z',
    },
    {
      id: 'sess-demo-hist-1',
      user_id: 'demo-user-001',
      vehicle_id: 'veh-demo-002',
      vehicle_type: 'Two Wheeler',
      vehicle_name: 'TVS Jupiter 125 (Blue)',
      registration_number: 'PB-08-DR-1184',
      parking_location_name: 'UniMall Open Two-Wheeler Bay',
      building_name: 'UniMall North Plaza',
      floor_number: 'Ground',
      parking_zone: 'Zone A (2W Shade)',
      row_number: 'Row 02',
      slot_number: 'TW-19',
      landmark: 'Next to Main Bookshop Entrance',
      latitude: 31.2539,
      longitude: 75.7032,
      photo_url: null,
      notes: '[Demo History] Helmet locked under seat.',
      parking_status: 'completed',
      reminder_at: null,
      share_token: null,
      share_expires_at: null,
      parked_at: '2026-12-07T09:10:00.000Z',
      completed_at: '2026-12-07T14:40:00.000Z',
      created_at: '2026-12-07T09:10:00.000Z',
    },
  ],
};

let memoryFallbackDb: DemoDatabase | null = null;

function readSeedData(): DemoDatabase {
  try {
    if (fs.existsSync(SEED_FILE)) {
      return JSON.parse(fs.readFileSync(SEED_FILE, 'utf-8')) as DemoDatabase;
    }
  } catch {
    // Fall back to embedded seed
  }
  return structuredClone(FALLBACK_SEED);
}

function ensureLoaded(): DemoDatabase {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(RUNTIME_FILE)) {
      const seed = readSeedData();
      fs.writeFileSync(RUNTIME_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    }
    const raw = fs.readFileSync(RUNTIME_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as DemoDatabase;
    memoryFallbackDb = parsed;
    return parsed;
  } catch {
    if (!memoryFallbackDb) {
      memoryFallbackDb = readSeedData();
    }
    return memoryFallbackDb;
  }
}

function persist(db: DemoDatabase): void {
  memoryFallbackDb = db;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(RUNTIME_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch {
    // Keep memoryFallbackDb updated when filesystem is unavailable
  }
}

export function hashDemoPassword(password: string): string {
  return crypto.createHash('sha256').update(`wdip:${password}`).digest('hex');
}

export const demoStore = {
  getUserById(userId: string): UserProfile | null {
    const db = ensureLoaded();
    const user = db.users.find((u) => u.id === userId);
    if (!user) return null;
    const { password_hash: _ignored, ...profile } = user;
    return profile;
  },

  findUserByEmail(email: string): (UserProfile & { password_hash?: string }) | null {
    const db = ensureLoaded();
    return db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) || null;
  },

  createUser(fullName: string, email: string, password: string): UserProfile {
    const db = ensureLoaded();
    const normalizedEmail = email.trim().toLowerCase();
    const existing = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      throw new Error('EMAIL_EXISTS');
    }
    const newUser: UserProfile & { password_hash?: string } = {
      id: `demo-user-${crypto.randomUUID().slice(0, 8)}`,
      full_name: fullName.trim(),
      email: normalizedEmail,
      profile_image: null,
      preferred_vehicle_id: null,
      notification_preferences: {
        parkingReminders: true,
        soundAlerts: false,
        reminderLeadMinutes: 15,
      },
      privacy_settings: {
        defaultShareHours: 4,
        saveGpsHistory: true,
      },
      password_hash: hashDemoPassword(password),
      created_at: new Date().toISOString(),
    };
    db.users.push(newUser);
    persist(db);
    const { password_hash: _ignored, ...profile } = newUser;
    return profile;
  },

  updateUser(userId: string, patch: Partial<UserProfile>): UserProfile | null {
    const db = ensureLoaded();
    const idx = db.users.findIndex((u) => u.id === userId);
    if (idx === -1) return null;
    db.users[idx] = {
      ...db.users[idx],
      ...patch,
      id: db.users[idx].id,
    };
    persist(db);
    const { password_hash: _ignored, ...profile } = db.users[idx];
    return profile;
  },

  deleteUser(userId: string): boolean {
    const db = ensureLoaded();
    const before = db.users.length;
    db.users = db.users.filter((u) => u.id !== userId);
    db.vehicles = db.vehicles.filter((v) => v.user_id !== userId);
    db.parking_sessions = db.parking_sessions.filter((s) => s.user_id !== userId);
    persist(db);
    return db.users.length < before;
  },

  resetDemoAccount(userId: string): void {
    const db = ensureLoaded();
    const seed = readSeedData();
    if (userId === 'demo-user-001') {
      db.users = [
        ...db.users.filter((u) => u.id !== 'demo-user-001'),
        ...seed.users.filter((u) => u.id === 'demo-user-001'),
      ];
      db.vehicles = [
        ...db.vehicles.filter((v) => v.user_id !== 'demo-user-001'),
        ...seed.vehicles.filter((v) => v.user_id === 'demo-user-001'),
      ];
      db.parking_sessions = [
        ...db.parking_sessions.filter((s) => s.user_id !== 'demo-user-001'),
        ...seed.parking_sessions.filter((s) => s.user_id === 'demo-user-001'),
      ];
      persist(db);
    }
  },

  // Vehicles
  listVehicles(userId: string): Vehicle[] {
    const db = ensureLoaded();
    return db.vehicles
      .filter((v) => v.user_id === userId)
      .sort((a, b) => Number(b.is_default) - Number(a.is_default));
  },

  createVehicle(
    userId: string,
    input: Pick<Vehicle, 'vehicle_type' | 'vehicle_name' | 'registration_number' | 'is_default'>
  ): Vehicle {
    const db = ensureLoaded();
    if (input.is_default) {
      db.vehicles = db.vehicles.map((v) => (v.user_id === userId ? { ...v, is_default: false } : v));
    }
    const created: Vehicle = {
      id: `veh-${crypto.randomUUID().slice(0, 8)}`,
      user_id: userId,
      vehicle_type: input.vehicle_type,
      vehicle_name: input.vehicle_name || null,
      registration_number: input.registration_number || null,
      is_default: Boolean(input.is_default),
      created_at: new Date().toISOString(),
    };
    db.vehicles.push(created);
    if (created.is_default) {
      db.users = db.users.map((u) =>
        u.id === userId ? { ...u, preferred_vehicle_id: created.id } : u
      );
    }
    persist(db);
    return created;
  },

  updateVehicle(userId: string, vehicleId: string, patch: Partial<Vehicle>): Vehicle | null {
    const db = ensureLoaded();
    const idx = db.vehicles.findIndex((v) => v.id === vehicleId && v.user_id === userId);
    if (idx === -1) return null;
    if (patch.is_default) {
      db.vehicles = db.vehicles.map((v) => (v.user_id === userId ? { ...v, is_default: false } : v));
      db.users = db.users.map((u) =>
        u.id === userId ? { ...u, preferred_vehicle_id: vehicleId } : u
      );
    }
    db.vehicles[idx] = { ...db.vehicles[idx], ...patch, id: vehicleId, user_id: userId };
    persist(db);
    return db.vehicles[idx];
  },

  deleteVehicle(userId: string, vehicleId: string): boolean {
    const db = ensureLoaded();
    const before = db.vehicles.length;
    db.vehicles = db.vehicles.filter((v) => !(v.id === vehicleId && v.user_id === userId));
    db.users = db.users.map((u) =>
      u.id === userId && u.preferred_vehicle_id === vehicleId
        ? { ...u, preferred_vehicle_id: null }
        : u
    );
    persist(db);
    return db.vehicles.length < before;
  },

  // Parking Sessions
  listSessions(userId: string): ParkingSession[] {
    const db = ensureLoaded();
    return db.parking_sessions.filter((s) => s.user_id === userId);
  },

  getSessionById(userId: string, sessionId: string): ParkingSession | null {
    const db = ensureLoaded();
    return db.parking_sessions.find((s) => s.id === sessionId && s.user_id === userId) || null;
  },

  getActiveSession(userId: string): ParkingSession | null {
    const db = ensureLoaded();
    return (
      db.parking_sessions.find(
        (s) => s.user_id === userId && s.parking_status === 'active'
      ) || null
    );
  },

  createSession(userId: string, session: Omit<ParkingSession, 'id' | 'user_id' | 'created_at'>): ParkingSession {
    const db = ensureLoaded();
    const created: ParkingSession = {
      ...session,
      id: `sess-${crypto.randomUUID().slice(0, 8)}`,
      user_id: userId,
      created_at: new Date().toISOString(),
    };
    db.parking_sessions.unshift(created);
    persist(db);
    return created;
  },

  updateSession(userId: string, sessionId: string, patch: Partial<ParkingSession>): ParkingSession | null {
    const db = ensureLoaded();
    const idx = db.parking_sessions.findIndex((s) => s.id === sessionId && s.user_id === userId);
    if (idx === -1) return null;
    db.parking_sessions[idx] = {
      ...db.parking_sessions[idx],
      ...patch,
      id: sessionId,
      user_id: userId,
    };
    persist(db);
    return db.parking_sessions[idx];
  },

  deleteSession(userId: string, sessionId: string): boolean {
    const db = ensureLoaded();
    const before = db.parking_sessions.length;
    db.parking_sessions = db.parking_sessions.filter(
      (s) => !(s.id === sessionId && s.user_id === userId)
    );
    persist(db);
    return db.parking_sessions.length < before;
  },

  getSharedSession(token: string): ParkingSession | null {
    const db = ensureLoaded();
    const match = db.parking_sessions.find((s) => s.share_token === token);
    if (!match) return null;
    if (match.share_expires_at && new Date(match.share_expires_at).getTime() <= Date.now()) {
      return null;
    }
    return match;
  },
};
