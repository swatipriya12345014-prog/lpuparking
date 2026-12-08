import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Router } from 'express';
import multer from 'multer';
import { IS_VERCEL, UPLOADS_DIR, isSupabaseConfigured } from '../config.js';
import { requireAuth } from '../middleware/auth.js';
import { createUserSupabaseClient } from '../services/supabaseClient.js';

try {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
} catch {
  // Ignore if filesystem is read-only
}

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      cb(new Error('Only JPG, PNG, WebP, or GIF images are supported.'));
      return;
    }
    cb(null, true);
  },
});

export const uploadsRouter = Router();
uploadsRouter.use(requireAuth);

uploadsRouter.post('/', upload.single('photo'), async (req, res) => {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: 'No image file provided.' });
    return;
  }

  const ext = path.extname(file.originalname) || '.jpg';
  const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;

  if (!isSupabaseConfigured) {
    if (IS_VERCEL) {
      // Return inline data URL on Vercel serverless so images render across invocations
      const base64 = file.buffer.toString('base64');
      res.status(201).json({ url: `data:${file.mimetype};base64,${base64}` });
      return;
    }
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    const dest = path.join(UPLOADS_DIR, safeName);
    fs.writeFileSync(dest, file.buffer);
    res.status(201).json({ url: `/uploads/${safeName}` });
    return;
  }

  try {
    const supabase = createUserSupabaseClient(req.accessToken!);
    const objectPath = `${req.authUser!.id}/${safeName}`;
    const { error } = await supabase.storage
      .from('parking-photos')
      .upload(objectPath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    const { data: publicUrlData } = supabase.storage
      .from('parking-photos')
      .getPublicUrl(objectPath);

    res.status(201).json({ url: publicUrlData.publicUrl });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Failed to upload image.' });
  }
});
