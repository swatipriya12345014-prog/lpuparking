import { Router } from 'express';
import { isSupabaseConfigured } from '../config.js';
import { demoStore } from '../services/demoStore.js';
import { createPublicSupabaseClient } from '../services/supabaseClient.js';

export const shareRouter = Router();

shareRouter.get('/:token', async (req, res) => {
  const token = req.params.token?.trim();
  if (!token) {
    res.status(400).json({ error: 'Share token is required.' });
    return;
  }

  if (!isSupabaseConfigured) {
    const session = demoStore.getSharedSession(token);
    if (!session) {
      res.status(404).json({ error: 'This shared parking link is invalid or has expired.' });
      return;
    }
    res.json({
      shared: {
        id: session.id,
        parking_location_name: session.parking_location_name,
        building_name: session.building_name,
        floor_number: session.floor_number,
        parking_zone: session.parking_zone,
        row_number: session.row_number,
        slot_number: session.slot_number,
        landmark: session.landmark,
        latitude: session.latitude,
        longitude: session.longitude,
        vehicle_type: session.vehicle_type,
        vehicle_name: session.vehicle_name,
        photo_url: session.photo_url,
        notes: session.notes,
        parking_status: session.parking_status,
        parked_at: session.parked_at,
        share_expires_at: session.share_expires_at,
      },
    });
    return;
  }

  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase.rpc('get_shared_parking_session', {
      p_token: token,
    });

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    const row = Array.isArray(data) ? data[0] : data;
    if (!row) {
      res.status(404).json({ error: 'This shared parking link is invalid or has expired.' });
      return;
    }

    res.json({ shared: row });
  } catch (err) {
    console.error('Get shared session error:', err);
    res.status(500).json({ error: 'Failed to retrieve shared parking session.' });
  }
});
