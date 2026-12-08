import type { NextFunction, Request, Response } from 'express';
import { isSupabaseConfigured } from '../config.js';
import { demoStore } from '../services/demoStore.js';
import { createUserSupabaseClient } from '../services/supabaseClient.js';

export interface AuthContextUser {
  id: string;
  email: string;
  fullName: string;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthContextUser;
      accessToken?: string;
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Invalid authorization token.' });
    return;
  }

  if (!isSupabaseConfigured) {
    if (!token.startsWith('demo:')) {
      res.status(401).json({ error: 'Invalid demo session token.' });
      return;
    }
    const userId = token.slice('demo:'.length).trim();
    const user = demoStore.getUserById(userId);
    if (!user) {
      res.status(401).json({ error: 'Demo user session not found. Please sign in again.' });
      return;
    }
    req.authUser = {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
    };
    req.accessToken = token;
    next();
    return;
  }

  try {
    const supabase = createUserSupabaseClient(token);
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      res.status(401).json({ error: 'Invalid or expired Supabase session.' });
      return;
    }
    req.authUser = {
      id: data.user.id,
      email: data.user.email || '',
      fullName:
        (data.user.user_metadata?.full_name as string) ||
        (data.user.user_metadata?.name as string) ||
        data.user.email?.split('@')[0] ||
        'Driver',
    };
    req.accessToken = token;
    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    res.status(500).json({ error: 'Authentication verification failed.' });
  }
}
