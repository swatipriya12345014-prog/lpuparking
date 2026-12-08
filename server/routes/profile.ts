import { Router } from 'express';
import { isSupabaseConfigured } from '../config.js';
import { requireAuth } from '../middleware/auth.js';
import { demoStore } from '../services/demoStore.js';
import { createAdminSupabaseClient, createUserSupabaseClient } from '../services/supabaseClient.js';
import type { UserProfile } from '../types.js';

export const profileRouter = Router();
profileRouter.use(requireAuth);

profileRouter.get('/', async (req, res) => {
  const userId = req.authUser!.id;

  if (!isSupabaseConfigured) {
    const profile = demoStore.getUserById(userId);
    if (!profile) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }
    res.json({ profile });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    if (!data) {
      const { data: created, error: createError } = await supabase
        .from('users')
        .upsert({
          id: userId,
          full_name: req.authUser!.fullName,
          email: req.authUser!.email,
        })
        .select('*')
        .single();

      if (createError) {
        res.status(400).json({ error: createError.message });
        return;
      }
      res.json({ profile: created });
      return;
    }

    res.json({ profile: data });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ error: 'Failed to fetch user profile.' });
  }
});

profileRouter.patch('/', async (req, res) => {
  const userId = req.authUser!.id;
  const body = req.body as Partial<UserProfile>;

  const patch: Partial<UserProfile> = {};
  if (body.full_name !== undefined) {
    if (!body.full_name.trim()) {
      res.status(400).json({ error: 'Full name cannot be empty.' });
      return;
    }
    patch.full_name = body.full_name.trim();
  }
  if (body.profile_image !== undefined) patch.profile_image = body.profile_image;
  if (body.preferred_vehicle_id !== undefined) patch.preferred_vehicle_id = body.preferred_vehicle_id;
  if (body.notification_preferences !== undefined) patch.notification_preferences = body.notification_preferences;
  if (body.privacy_settings !== undefined) patch.privacy_settings = body.privacy_settings;

  if (!isSupabaseConfigured) {
    const updated = demoStore.updateUser(userId, patch);
    if (!updated) {
      res.status(404).json({ error: 'User profile not found.' });
      return;
    }
    res.json({ profile: updated });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    const { data, error } = await supabase
      .from('users')
      .update(patch)
      .eq('id', userId)
      .select('*')
      .single();

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }
    res.json({ profile: data });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

profileRouter.post('/demo-reset', (req, res) => {
  if (isSupabaseConfigured) {
    res.status(400).json({ error: 'Only available in Demo Mode.' });
    return;
  }
  demoStore.resetDemoAccount(req.authUser!.id);
  res.json({ ok: true });
});

profileRouter.delete('/', async (req, res) => {
  const userId = req.authUser!.id;

  if (!isSupabaseConfigured) {
    demoStore.deleteUser(userId);
    res.json({ deleted: true });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    await supabase.from('parking_sessions').delete().eq('user_id', userId);
    await supabase.from('vehicles').delete().eq('user_id', userId);
    await supabase.from('users').delete().eq('id', userId);

    const adminClient = createAdminSupabaseClient();
    if (adminClient) {
      await adminClient.auth.admin.deleteUser(userId);
    }

    res.json({ deleted: true });
  } catch (err) {
    console.error('Delete account error:', err);
    res.status(500).json({ error: 'Failed to delete account.' });
  }
});
