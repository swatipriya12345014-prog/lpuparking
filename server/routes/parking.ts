import crypto from 'node:crypto';
import { Router } from 'express';
import { isSupabaseConfigured } from '../config.js';
import { requireAuth } from '../middleware/auth.js';
import { demoStore } from '../services/demoStore.js';
import { createUserSupabaseClient } from '../services/supabaseClient.js';
import type { ParkingSession, SaveParkingPayload, VehicleType } from '../types.js';

export const parkingRouter = Router();
parkingRouter.use(requireAuth);

const VALID_VEHICLE_TYPES: VehicleType[] = ['Two Wheeler', 'Four Wheeler', 'Other'];

function filterAndSortSessions(
  sessions: ParkingSession[],
  query: {
    status?: string;
    search?: string;
    vehicleType?: string;
    date?: string;
    sort?: string;
  }
): ParkingSession[] {
  let result = [...sessions];

  if (query.status === 'active' || query.status === 'completed') {
    result = result.filter((s) => s.parking_status === query.status);
  }

  if (query.vehicleType && query.vehicleType !== 'all') {
    result = result.filter((s) => s.vehicle_type === query.vehicleType);
  }

  if (query.date) {
    result = result.filter((s) => s.parked_at.slice(0, 10) === query.date);
  }

  if (query.search?.trim()) {
    const term = query.search.trim().toLowerCase();
    result = result.filter((s) =>
      [
        s.parking_location_name,
        s.building_name,
        s.floor_number,
        s.parking_zone,
        s.row_number,
        s.slot_number,
        s.landmark,
        s.vehicle_name,
        s.registration_number,
        s.notes,
      ]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(term))
    );
  }

  result.sort((a, b) => {
    const ta = new Date(a.parked_at).getTime();
    const tb = new Date(b.parked_at).getTime();
    return query.sort === 'oldest' ? ta - tb : tb - ta;
  });

  return result;
}

parkingRouter.get('/', async (req, res) => {
  const userId = req.authUser!.id;
  const query = req.query as Record<string, string | undefined>;

  if (!isSupabaseConfigured) {
    const sessions = filterAndSortSessions(demoStore.listSessions(userId), query);
    res.json({ sessions });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    const { data, error } = await supabase
      .from('parking_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('parked_at', { ascending: query.sort === 'oldest' });

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    const sessions = filterAndSortSessions((data || []) as ParkingSession[], query);
    res.json({ sessions });
  } catch (err) {
    console.error('List parking error:', err);
    res.status(500).json({ error: 'Failed to load parking sessions.' });
  }
});

parkingRouter.get('/active', async (req, res) => {
  const userId = req.authUser!.id;

  if (!isSupabaseConfigured) {
    const session = demoStore.getActiveSession(userId);
    res.json({ session });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    const { data, error } = await supabase
      .from('parking_sessions')
      .select('*')
      .eq('user_id', userId)
      .eq('parking_status', 'active')
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    res.json({ session: data || null });
  } catch (err) {
    console.error('Active parking error:', err);
    res.status(500).json({ error: 'Failed to fetch active parking session.' });
  }
});

parkingRouter.get('/:id', async (req, res) => {
  const userId = req.authUser!.id;
  const sessionId = req.params.id;

  if (!isSupabaseConfigured) {
    const session = demoStore.getSessionById(userId, sessionId);
    if (!session) {
      res.status(404).json({ error: 'Parking session not found.' });
      return;
    }
    res.json({ session });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    const { data, error } = await supabase
      .from('parking_sessions')
      .select('*')
      .eq('id', sessionId)
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Parking session not found.' });
      return;
    }
    res.json({ session: data });
  } catch (err) {
    console.error('Get parking error:', err);
    res.status(500).json({ error: 'Failed to load parking session.' });
  }
});

parkingRouter.post('/', async (req, res) => {
  const userId = req.authUser!.id;
  const body = req.body as SaveParkingPayload;

  if (!body.parking_location_name?.trim()) {
    res.status(400).json({ error: 'Parking location name is required.' });
    return;
  }

  if (!body.vehicle_type || !VALID_VEHICLE_TYPES.includes(body.vehicle_type)) {
    res.status(400).json({ error: 'Please choose a valid vehicle type.' });
    return;
  }

  const lat =
    body.latitude !== undefined && body.latitude !== null && body.latitude !== ('' as unknown as number)
      ? Number(body.latitude)
      : null;
  const lng =
    body.longitude !== undefined && body.longitude !== null && body.longitude !== ('' as unknown as number)
      ? Number(body.longitude)
      : null;

  if ((lat !== null && Number.isNaN(lat)) || (lng !== null && Number.isNaN(lng))) {
    res.status(400).json({ error: 'Coordinates must be valid numbers.' });
    return;
  }

  const nowIso = new Date().toISOString();
  const payload = {
    vehicle_id: body.vehicle_id || null,
    vehicle_type: body.vehicle_type,
    vehicle_name: body.vehicle_name?.trim() || null,
    registration_number: body.registration_number?.trim() || null,
    parking_location_name: body.parking_location_name.trim(),
    building_name: body.building_name?.trim() || null,
    floor_number: body.floor_number?.trim() || null,
    parking_zone: body.parking_zone?.trim() || null,
    row_number: body.row_number?.trim() || null,
    slot_number: body.slot_number?.trim() || null,
    landmark: body.landmark?.trim() || null,
    latitude: lat,
    longitude: lng,
    photo_url: body.photo_url || null,
    notes: body.notes?.trim() || null,
    parking_status: 'active' as const,
    reminder_at: body.reminder_at || null,
    share_token: null,
    share_expires_at: null,
    parked_at: body.parked_at || nowIso,
    completed_at: null,
  };

  if (!isSupabaseConfigured) {
    const existingActive = demoStore.getActiveSession(userId);
    if (existingActive) {
      if (!body.complete_existing_active) {
        res.status(409).json({
          error: 'You already have an active parking session.',
          code: 'ACTIVE_SESSION_EXISTS',
          activeSession: existingActive,
        });
        return;
      }
      demoStore.updateSession(userId, existingActive.id, {
        parking_status: 'completed',
        completed_at: nowIso,
      });
    }

    const session = demoStore.createSession(userId, payload);
    res.status(201).json({ session });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    const { data: existingActive } = await supabase
      .from('parking_sessions')
      .select('*')
      .eq('user_id', userId)
      .eq('parking_status', 'active')
      .maybeSingle();

    if (existingActive) {
      if (!body.complete_existing_active) {
        res.status(409).json({
          error: 'You already have an active parking session.',
          code: 'ACTIVE_SESSION_EXISTS',
          activeSession: existingActive,
        });
        return;
      }
      await supabase
        .from('parking_sessions')
        .update({ parking_status: 'completed', completed_at: nowIso })
        .eq('id', existingActive.id)
        .eq('user_id', userId);
    }

    const { data, error } = await supabase
      .from('parking_sessions')
      .insert({ ...payload, user_id: userId })
      .select('*')
      .single();

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    res.status(201).json({ session: data });
  } catch (err) {
    console.error('Create parking error:', err);
    res.status(500).json({ error: 'Failed to save parking location.' });
  }
});

parkingRouter.patch('/:id', async (req, res) => {
  const userId = req.authUser!.id;
  const sessionId = req.params.id;
  const body = req.body as Partial<SaveParkingPayload> & { parking_status?: 'active' | 'completed' };

  if (body.vehicle_type && !VALID_VEHICLE_TYPES.includes(body.vehicle_type)) {
    res.status(400).json({ error: 'Invalid vehicle type.' });
    return;
  }

  const patch: Partial<ParkingSession> = {};
  if (body.vehicle_id !== undefined) patch.vehicle_id = body.vehicle_id || null;
  if (body.vehicle_type !== undefined) patch.vehicle_type = body.vehicle_type;
  if (body.vehicle_name !== undefined) patch.vehicle_name = body.vehicle_name?.trim() || null;
  if (body.registration_number !== undefined) patch.registration_number = body.registration_number?.trim() || null;
  if (body.parking_location_name !== undefined) {
    if (!body.parking_location_name.trim()) {
      res.status(400).json({ error: 'Parking location name cannot be empty.' });
      return;
    }
    patch.parking_location_name = body.parking_location_name.trim();
  }
  if (body.building_name !== undefined) patch.building_name = body.building_name?.trim() || null;
  if (body.floor_number !== undefined) patch.floor_number = body.floor_number?.trim() || null;
  if (body.parking_zone !== undefined) patch.parking_zone = body.parking_zone?.trim() || null;
  if (body.row_number !== undefined) patch.row_number = body.row_number?.trim() || null;
  if (body.slot_number !== undefined) patch.slot_number = body.slot_number?.trim() || null;
  if (body.landmark !== undefined) patch.landmark = body.landmark?.trim() || null;
  if (body.latitude !== undefined) patch.latitude = body.latitude === null ? null : Number(body.latitude);
  if (body.longitude !== undefined) patch.longitude = body.longitude === null ? null : Number(body.longitude);
  if (body.photo_url !== undefined) patch.photo_url = body.photo_url || null;
  if (body.notes !== undefined) patch.notes = body.notes?.trim() || null;
  if (body.reminder_at !== undefined) patch.reminder_at = body.reminder_at || null;

  if (!isSupabaseConfigured) {
    const updated = demoStore.updateSession(userId, sessionId, patch);
    if (!updated) {
      res.status(404).json({ error: 'Parking session not found.' });
      return;
    }
    res.json({ session: updated });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    const { data, error } = await supabase
      .from('parking_sessions')
      .update(patch)
      .eq('id', sessionId)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Parking session not found.' });
      return;
    }
    res.json({ session: data });
  } catch (err) {
    console.error('Update parking error:', err);
    res.status(500).json({ error: 'Failed to update parking session.' });
  }
});

parkingRouter.post('/:id/complete', async (req, res) => {
  const userId = req.authUser!.id;
  const sessionId = req.params.id;
  const completedAt = new Date().toISOString();

  if (!isSupabaseConfigured) {
    const updated = demoStore.updateSession(userId, sessionId, {
      parking_status: 'completed',
      completed_at: completedAt,
    });
    if (!updated) {
      res.status(404).json({ error: 'Parking session not found.' });
      return;
    }
    res.json({ session: updated });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    const { data, error } = await supabase
      .from('parking_sessions')
      .update({ parking_status: 'completed', completed_at: completedAt })
      .eq('id', sessionId)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Parking session not found.' });
      return;
    }
    res.json({ session: data });
  } catch (err) {
    console.error('Complete parking error:', err);
    res.status(500).json({ error: 'Failed to complete parking session.' });
  }
});

parkingRouter.post('/:id/share', async (req, res) => {
  const userId = req.authUser!.id;
  const sessionId = req.params.id;
  const hours = Math.min(72, Math.max(1, Number(req.body?.hours || 4)));
  const shareToken = crypto.randomBytes(16).toString('hex');
  const shareExpiresAt = new Date(Date.now() + hours * 3600 * 1000).toISOString();

  if (!isSupabaseConfigured) {
    const updated = demoStore.updateSession(userId, sessionId, {
      share_token: shareToken,
      share_expires_at: shareExpiresAt,
    });
    if (!updated) {
      res.status(404).json({ error: 'Parking session not found.' });
      return;
    }
    res.json({ session: updated, shareToken, shareExpiresAt });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    const { data, error } = await supabase
      .from('parking_sessions')
      .update({ share_token: shareToken, share_expires_at: shareExpiresAt })
      .eq('id', sessionId)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Parking session not found.' });
      return;
    }
    res.json({ session: data, shareToken, shareExpiresAt });
  } catch (err) {
    console.error('Share parking error:', err);
    res.status(500).json({ error: 'Failed to create share link.' });
  }
});

parkingRouter.delete('/:id/share', async (req, res) => {
  const userId = req.authUser!.id;
  const sessionId = req.params.id;

  if (!isSupabaseConfigured) {
    const updated = demoStore.updateSession(userId, sessionId, {
      share_token: null,
      share_expires_at: null,
    });
    if (!updated) {
      res.status(404).json({ error: 'Parking session not found.' });
      return;
    }
    res.json({ session: updated });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    const { data, error } = await supabase
      .from('parking_sessions')
      .update({ share_token: null, share_expires_at: null })
      .eq('id', sessionId)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Parking session not found.' });
      return;
    }
    res.json({ session: data });
  } catch (err) {
    console.error('Revoke share error:', err);
    res.status(500).json({ error: 'Failed to revoke share link.' });
  }
});

parkingRouter.delete('/:id', async (req, res) => {
  const userId = req.authUser!.id;
  const sessionId = req.params.id;

  if (!isSupabaseConfigured) {
    const deleted = demoStore.deleteSession(userId, sessionId);
    if (!deleted) {
      res.status(404).json({ error: 'Parking session not found.' });
      return;
    }
    res.json({ deleted: true });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    const { error } = await supabase
      .from('parking_sessions')
      .delete()
      .eq('id', sessionId)
      .eq('user_id', userId);

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }
    res.json({ deleted: true });
  } catch (err) {
    console.error('Delete parking error:', err);
    res.status(500).json({ error: 'Failed to delete parking session.' });
  }
});
