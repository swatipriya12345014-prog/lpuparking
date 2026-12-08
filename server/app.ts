import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { CLIENT_URL, IS_VERCEL, UPLOADS_DIR } from './config.js';
import { healthRouter } from './routes/health.js';
import { parkingRouter } from './routes/parking.js';
import { vehiclesRouter } from './routes/vehicles.js';
import { profileRouter } from './routes/profile.js';
import { shareRouter } from './routes/share.js';
import { uploadsRouter } from './routes/uploads.js';

export const app = express();

app.use(
  cors({
    origin: (origin, cb) => {
      if (
        !origin ||
        origin === CLIENT_URL ||
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:') ||
        origin.endsWith('.vercel.app')
      ) {
        cb(null, true);
        return;
      }
      cb(null, true);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

if (!IS_VERCEL) {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  app.use('/uploads', express.static(UPLOADS_DIR));
}

const apiRouter = express.Router();
apiRouter.use('/', healthRouter);
apiRouter.use('/parking', parkingRouter);
apiRouter.use('/vehicles', vehiclesRouter);
apiRouter.use('/profile', profileRouter);
apiRouter.use('/share', shareRouter);
apiRouter.use('/uploads', uploadsRouter);

app.use('/api', apiRouter);
if (IS_VERCEL) {
  app.use('/', apiRouter);
}

// Serve built frontend in standalone Node production when dist/ exists
if (!IS_VERCEL) {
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
}

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled server error:', err);
  res.status(400).json({ error: err.message || 'Unexpected server error.' });
});

export default app;
