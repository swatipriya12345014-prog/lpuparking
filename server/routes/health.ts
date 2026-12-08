import { Router } from 'express';
import { isSupabaseConfigured } from '../config.js';
import { demoStore, hashDemoPassword } from '../services/demoStore.js';

export const healthRouter = Router();

healthRouter.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'Where Did I Park? API',
    mode: isSupabaseConfigured ? 'supabase' : 'demo',
    supabaseConfigured: isSupabaseConfigured,
    timestamp: new Date().toISOString(),
  });
});

// Demo mode authentication endpoints (disabled when Supabase is configured)
healthRouter.post('/demo-auth/login', (req, res) => {
  if (isSupabaseConfigured) {
    res.status(400).json({ error: 'Demo auth is disabled when Supabase is configured.' });
    return;
  }

  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const normalized = email.trim().toLowerCase();
  const user = demoStore.findUserByEmail(normalized);
  if (!user) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  // Seeded demo account allows demo@wheredidipark.app with any non-empty password >= 6 or 'demo1234'
  const isSeededDemo = user.id === 'demo-user-001' && !user.password_hash;
  const passwordMatches = isSeededDemo
    ? password.length >= 4
    : user.password_hash === hashDemoPassword(password);

  if (!passwordMatches) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const { password_hash: _ignored, ...profile } = user;
  res.json({
    token: `demo:${user.id}`,
    user: profile,
  });
});

healthRouter.post('/demo-auth/signup', (req, res) => {
  if (isSupabaseConfigured) {
    res.status(400).json({ error: 'Demo auth is disabled when Supabase is configured.' });
    return;
  }

  const { full_name, email, password } = req.body as {
    full_name?: string;
    email?: string;
    password?: string;
  };

  if (!full_name?.trim() || !email?.trim() || !password) {
    res.status(400).json({ error: 'Full name, email, and password are required.' });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    return;
  }

  try {
    const profile = demoStore.createUser(full_name, email, password);
    res.status(201).json({
      token: `demo:${profile.id}`,
      user: profile,
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'EMAIL_EXISTS') {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    res.status(500).json({ error: 'Failed to create demo account.' });
  }
});
