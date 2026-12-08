import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import type { ParkingSession, SaveParkingPayload, Vehicle } from '@/types/parking';

interface ParkingContextValue {
  sessions: ParkingSession[];
  activeSession: ParkingSession | null;
  historySessions: ParkingSession[];
  vehicles: Vehicle[];
  loading: boolean;
  refreshAll: () => Promise<void>;
  saveParking: (payload: SaveParkingPayload) => Promise<ParkingSession>;
  updateParking: (id: string, patch: Partial<SaveParkingPayload>) => Promise<ParkingSession>;
  completeParking: (id: string) => Promise<ParkingSession>;
  deleteParking: (id: string) => Promise<void>;
  createShareLink: (id: string, hours?: number) => Promise<{ shareToken: string; shareExpiresAt: string }>;
  revokeShareLink: (id: string) => Promise<void>;
  addVehicle: (
    payload: Pick<Vehicle, 'vehicle_type' | 'vehicle_name' | 'registration_number' | 'is_default'>
  ) => Promise<Vehicle>;
  updateVehicle: (id: string, patch: Partial<Vehicle>) => Promise<Vehicle>;
  deleteVehicle: (id: string) => Promise<void>;
  uploadPhoto: (file: File) => Promise<string>;
}

const ParkingContext = createContext<ParkingContextValue | null>(null);

export const ParkingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, user } = useAuth();
  const { showToast } = useToast();
  const [sessions, setSessions] = useState<ParkingSession[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(false);
  const triggeredRemindersRef = useRef<Set<string>>(new Set());

  const refreshAll = useCallback(async () => {
    if (!token) {
      setSessions([]);
      setVehicles([]);
      return;
    }
    setLoading(true);
    try {
      const [sessRes, vehRes] = await Promise.all([
        api.listParkingSessions(token, { sort: 'newest' }),
        api.listVehicles(token),
      ]);
      setSessions(sessRes.sessions);
      setVehicles(vehRes.vehicles);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refreshAll().catch(() => undefined);
  }, [refreshAll]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.parking_status === 'active') || null,
    [sessions]
  );

  const historySessions = useMemo(
    () => sessions.filter((s) => s.parking_status === 'completed'),
    [sessions]
  );

  // Parking reminder check every 30s
  useEffect(() => {
    if (!activeSession?.reminder_at || !user?.notification_preferences?.parkingReminders) {
      return;
    }

    const checkReminder = () => {
      const reminderKey = `${activeSession.id}:${activeSession.reminder_at}`;
      if (triggeredRemindersRef.current.has(reminderKey)) return;
      const target = new Date(activeSession.reminder_at!).getTime();
      if (Date.now() >= target) {
        triggeredRemindersRef.current.add(reminderKey);
        showToast({
          type: 'info',
          title: 'Parking Reminder',
          description: `Remember your vehicle at ${activeSession.parking_location_name}${
            activeSession.slot_number ? ` (Slot ${activeSession.slot_number})` : ''
          }.`,
        });
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          new Notification('Where Did I Park? Reminder', {
            body: `Check your vehicle parked at ${activeSession.parking_location_name}`,
          });
        }
      }
    };

    checkReminder();
    const timer = window.setInterval(checkReminder, 30000);
    return () => window.clearInterval(timer);
  }, [activeSession, user?.notification_preferences?.parkingReminders, showToast]);

  const saveParking = useCallback(
    async (payload: SaveParkingPayload) => {
      if (!token) throw new Error('Not authenticated');
      const { session } = await api.createParking(token, payload);
      await refreshAll();
      return session;
    },
    [token, refreshAll]
  );

  const updateParking = useCallback(
    async (id: string, patch: Partial<SaveParkingPayload>) => {
      if (!token) throw new Error('Not authenticated');
      const { session } = await api.updateParking(token, id, patch);
      setSessions((prev) => prev.map((s) => (s.id === id ? session : s)));
      return session;
    },
    [token]
  );

  const completeParking = useCallback(
    async (id: string) => {
      if (!token) throw new Error('Not authenticated');
      const { session } = await api.completeParking(token, id);
      setSessions((prev) => prev.map((s) => (s.id === id ? session : s)));
      return session;
    },
    [token]
  );

  const deleteParking = useCallback(
    async (id: string) => {
      if (!token) throw new Error('Not authenticated');
      await api.deleteParking(token, id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
    },
    [token]
  );

  const createShareLink = useCallback(
    async (id: string, hours = 4) => {
      if (!token) throw new Error('Not authenticated');
      const res = await api.createShareLink(token, id, hours);
      setSessions((prev) => prev.map((s) => (s.id === id ? res.session : s)));
      return { shareToken: res.shareToken, shareExpiresAt: res.shareExpiresAt };
    },
    [token]
  );

  const revokeShareLink = useCallback(
    async (id: string) => {
      if (!token) throw new Error('Not authenticated');
      const res = await api.revokeShareLink(token, id);
      setSessions((prev) => prev.map((s) => (s.id === id ? res.session : s)));
    },
    [token]
  );

  const addVehicle = useCallback(
    async (
      payload: Pick<Vehicle, 'vehicle_type' | 'vehicle_name' | 'registration_number' | 'is_default'>
    ) => {
      if (!token) throw new Error('Not authenticated');
      const { vehicle } = await api.createVehicle(token, payload);
      await refreshAll();
      return vehicle;
    },
    [token, refreshAll]
  );

  const updateVehicle = useCallback(
    async (id: string, patch: Partial<Vehicle>) => {
      if (!token) throw new Error('Not authenticated');
      const { vehicle } = await api.updateVehicle(token, id, patch);
      await refreshAll();
      return vehicle;
    },
    [token, refreshAll]
  );

  const deleteVehicle = useCallback(
    async (id: string) => {
      if (!token) throw new Error('Not authenticated');
      await api.deleteVehicle(token, id);
      setVehicles((prev) => prev.filter((v) => v.id !== id));
    },
    [token]
  );

  const uploadPhoto = useCallback(
    async (file: File) => {
      if (!token) throw new Error('Not authenticated');
      const { url } = await api.uploadPhoto(token, file);
      return url;
    },
    [token]
  );

  return (
    <ParkingContext.Provider
      value={{
        sessions,
        activeSession,
        historySessions,
        vehicles,
        loading,
        refreshAll,
        saveParking,
        updateParking,
        completeParking,
        deleteParking,
        createShareLink,
        revokeShareLink,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        uploadPhoto,
      }}
    >
      {children}
    </ParkingContext.Provider>
  );
};

export function useParking() {
  const ctx = useContext(ParkingContext);
  if (!ctx) throw new Error('useParking must be used within ParkingProvider');
  return ctx;
}
