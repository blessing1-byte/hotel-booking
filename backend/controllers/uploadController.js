import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { cloudinaryConfigured, uploadBuffer } from '../configs/cloudinary.js';
import { HttpError } from '../utils/serialize.js';

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) =>
    file.mimetype.startsWith('image/')
      ? cb(null, true)
      : cb(new HttpError(400, 'Only image files are allowed')),
});

export const LOCAL_UPLOAD_DIR = path.resolve('uploads');

// POST /api/admin/uploads (field name: images)
// Uses Cloudinary when configured; otherwise saves to ./uploads for local development.
export const uploadImages = async (req, res) => {
  const files = req.files || [];
  if (!files.length) throw new HttpError(400, 'No images received');

  let urls;
  if (cloudinaryConfigured) {
    urls = await Promise.all(files.map((f) => uploadBuffer(f.buffer)));
  } else {
    if (process.env.VERCEL) throw new HttpError(500, 'Cloudinary is not configured on the server');
    await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
    const base = `${req.protocol}://${req.get('host')}/uploads`;
    urls = await Promise.all(
      files.map(async (f) => {
        const ext = (path.extname(f.originalname) || '.jpg')
          .toLowerCase()
          .replace(/[^.a-z0-9]/g, '');
        const name = `${Date.now()}-${crypto.randomBytes(5).toString('hex')}${ext}`;
        await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, name), f.buffer);
        return `${base}/${name}`;
      }),
    );
  }
  res.json({ success: true, urls });
};
