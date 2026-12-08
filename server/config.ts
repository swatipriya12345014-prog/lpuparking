import fs from 'node:fs';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const IS_VERCEL = Boolean(process.env.VERCEL);
export const SERVER_ROOT = path.resolve(__dirname);
const PROJECT_SERVER_DIR = path.resolve(process.cwd(), 'server');
const BASE_RUNTIME_DIR = fs.existsSync(path.join(PROJECT_SERVER_DIR, 'data'))
  ? PROJECT_SERVER_DIR
  : SERVER_ROOT;

export const SEED_DIR = path.resolve(BASE_RUNTIME_DIR, 'data');
export const DATA_DIR = IS_VERCEL ? '/tmp/wdip-data' : SEED_DIR;
export const UPLOADS_DIR = IS_VERCEL
  ? '/tmp/wdip-uploads'
  : path.resolve(BASE_RUNTIME_DIR, 'uploads');

export const PORT = Number(process.env.PORT || 5001);
export const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

export const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
export const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
export const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
