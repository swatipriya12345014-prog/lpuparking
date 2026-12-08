import { Router } from 'express';
import { isSupabaseConfigured } from '../config.js';
import { requireAuth } from '../middleware/auth.js';
import { demoStore } from '../services/demoStore.js';
import { createUserSupabaseClient } from '../services/supabaseClient.js';
import type { VehicleType } from '../types.js';

export const vehiclesRouter = Router();
vehiclesRouter.use(requireAuth);

const VALID_TYPES: VehicleType[] = ['Two Wheeler', 'Four Wheeler', 'Other'];

vehiclesRouter.get('/', async (req, res) => {
  const userId = req.authUser!.id;

  if (!isSupabaseConfigured) {
    res.json({ vehicles: demoStore.listVehicles(userId) });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .eq('user_id', userId)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }
    res.json({ vehicles: data || [] });
  } catch (err) {
    console.error('List vehicles error:', err);
    res.status(500).json({ error: 'Failed to fetch vehicles.' });
  }
});

vehiclesRouter.post('/', async (req, res) => {
  const userId = req.authUser!.id;
  const { vehicle_type, vehicle_name, registration_number, is_default } = req.body as {
    vehicle_type?: VehicleType;
    vehicle_name?: string;
    registration_number?: string;
    is_default?: boolean;
  };

  if (!vehicle_type || !VALID_TYPES.includes(vehicle_type)) {
    res.status(400).json({ error: 'Please select a valid vehicle type.' });
    return;
  }

  if (!isSupabaseConfigured) {
    const vehicle = demoStore.createVehicle(userId, {
      vehicle_type,
      vehicle_name: vehicle_name?.trim() || null,
      registration_number: registration_number?.trim() || null,
      is_default: Boolean(is_default),
    });
    res.status(201).json({ vehicle });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    if (is_default) {
      await supabase.from('vehicles').update({ is_default: false }).eq('user_id', userId);
    }

    const { data, error } = await supabase
      .from('vehicles')
      .insert({
        user_id: userId,
        vehicle_type,
        vehicle_name: vehicle_name?.trim() || null,
        registration_number: registration_number?.trim() || null,
        is_default: Boolean(is_default),
      })
      .select('*')
      .single();

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    if (is_default && data) {
      await supabase.from('users').update({ preferred_vehicle_id: data.id }).eq('id', userId);
    }

    res.status(201).json({ vehicle: data });
  } catch (err) {
    console.error('Create vehicle error:', err);
    res.status(500).json({ error: 'Failed to save vehicle.' });
  }
});

vehiclesRouter.patch('/:id', async (req, res) => {
  const userId = req.authUser!.id;
  const vehicleId = req.params.id;
  const { vehicle_type, vehicle_name, registration_number, is_default } = req.body as {
    vehicle_type?: VehicleType;
    vehicle_name?: string | null;
    registration_number?: string | null;
    is_default?: boolean;
  };

  if (vehicle_type && !VALID_TYPES.includes(vehicle_type)) {
    res.status(400).json({ error: 'Invalid vehicle type.' });
    return;
  }

  const patch: Record<string, unknown> = {};
  if (vehicle_type !== undefined) patch.vehicle_type = vehicle_type;
  if (vehicle_name !== undefined) patch.vehicle_name = vehicle_name?.trim() || null;
  if (registration_number !== undefined) patch.registration_number = registration_number?.trim() || null;
  if (is_default !== undefined) patch.is_default = Boolean(is_default);

  if (!isSupabaseConfigured) {
    const vehicle = demoStore.updateVehicle(userId, vehicleId, patch);
    if (!vehicle) {
      res.status(404).json({ error: 'Vehicle not found.' });
      return;
    }
    res.json({ vehicle });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    if (is_default) {
      await supabase.from('vehicles').update({ is_default: false }).eq('user_id', userId);
    }
    const { data, error } = await supabase
      .from('vehicles')
      .update(patch)
      .eq('id', vehicleId)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Vehicle not found.' });
      return;
    }
    if (is_default) {
      await supabase.from('users').update({ preferred_vehicle_id: vehicleId }).eq('id', userId);
    }
    res.json({ vehicle: data });
  } catch (err) {
    console.error('Update vehicle error:', err);
    res.status(500).json({ error: 'Failed to update vehicle.' });
  }
});

vehiclesRouter.delete('/:id', async (req, res) => {
  const userId = req.authUser!.id;
  const vehicleId = req.params.id;

  if (!isSupabaseConfigured) {
    const deleted = demoStore.deleteVehicle(userId, vehicleId);
    if (!deleted) {
      res.status(404).json({ error: 'Vehicle not found.' });
      return;
    }
    res.json({ deleted: true });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    const { error } = await supabase
      .from('vehicles')
      .delete()
      .eq('id', vehicleId)
      .eq('user_id', userId);

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }
    res.json({ deleted: true });
  } catch (err) {
    console.error('Delete vehicle error:', err);
    res.status(500).json({ error: 'Failed to delete vehicle.' });
  }
});
