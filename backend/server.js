import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import clerkWebHook from './controllers/clerkWebhooks.js';
import publicRoutes from './routes/publicRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { LOCAL_UPLOAD_DIR } from './controllers/uploadController.js';

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim());
app.use(cors({ origin: allowedOrigins, credentials: true }));

// Clerk webhook needs the raw body for signature verification — register before express.json()
app.post('/api/clerk', express.raw({ type: 'application/json' }), clerkWebHook);

app.use(express.json({ limit: '1mb' }));
// Auth: Clerk session tokens are verified per-route in middleware/auth.js.
app.use('/uploads', express.static(LOCAL_UPLOAD_DIR, { maxAge: '7d' }));

app.get('/', (_req, res) => res.send('API IS WORKING'));
app.use('/api/admin', adminRoutes);
app.use('/api', publicRoutes);

app.use('/api', (_req, res) => res.status(404).json({ success: false, message: 'Not found' }));

// Express 5 forwards rejected promises from async handlers here.
app.use((err, _req, res) => {
  const status = err.status || (err.code === 'LIMIT_FILE_SIZE' ? 400 : 500);
  if (status >= 500) console.error(err);
  const message =
    err.code === 'LIMIT_FILE_SIZE'
      ? 'Each image must be under 8MB'
      : status >= 500 && err.code?.startsWith?.('P1')
        ? 'Database is unreachable, try again shortly'
        : status >= 500
          ? 'Something went wrong'
          : err.message;
  res.status(status).json({ success: false, message });
});

const PORT = process.env.PORT || 3000;
if (!process.env.VERCEL) app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

export default app;
