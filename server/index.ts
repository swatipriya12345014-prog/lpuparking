import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { CLIENT_URL, PORT, UPLOADS_DIR, isSupabaseConfigured } from './config.js';
import { healthRouter } from './routes/health.js';
import { parkingRouter } from './routes/parking.js';
import { vehiclesRouter } from './routes/vehicles.js';
import { profileRouter } from './routes/profile.js';
import { shareRouter } from './routes/share.js';
import { uploadsRouter } from './routes/uploads.js';

const app = express();

app.use(
  cors({
    origin: [CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
app.use('/uploads', express.static(UPLOADS_DIR));

app.use('/api', healthRouter);
app.use('/api/parking', parkingRouter);
app.use('/api/vehicles', vehiclesRouter);
app.use('/api/profile', profileRouter);
app.use('/api/share', shareRouter);
app.use('/api/uploads', uploadsRouter);

// Serve built frontend in production when dist/ exists
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      next();
      return;
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled server error:', err);
  res.status(400).json({ error: err.message || 'Unexpected server error.' });
});

app.listen(PORT, () => {
  console.log(
    `[Where Did I Park? API] Listening on http://localhost:${PORT} (mode: ${
      isSupabaseConfigured ? 'supabase' : 'demo'
    })`
  );
});
