import { randomBytes } from 'node:crypto';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import connectDB from './db.js';
import bookRoutes from './routes/books.js';

const app = express();
if (process.env.CLIENT_ORIGIN) app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
app.use(express.json());
app.use('/api/books', async (req, res, next) => {
  if (process.env.VERCEL) {
    res.set('Cache-Control', 'private, no-store');
    const cookie = req.headers.cookie?.match(/(?:^|; *)book_library=([a-f0-9]{64})(?:;|$)/);
    const libraryId = cookie?.[1] ?? randomBytes(32).toString('hex');
    res.locals.bookScope = { libraryId };
    if (!cookie) {
      res.cookie('book_library', libraryId, {
        httpOnly: true,
        sameSite: 'lax',
        secure: true,
        maxAge: 365 * 24 * 60 * 60 * 1000,
      });
    }
  }

  try {
    await connectDB();
  } catch (error) {
    console.error('MongoDB connection failed:', error.name);
    return res.status(503).json({ message: 'The library is temporarily unavailable.' });
  }

  next();
}, bookRoutes);
app.use('/api', (_req, res) => res.status(404).json({ message: 'Endpoint not found.' }));

app.use((error, _req, res, _next) => {
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: error.message });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON.' });
  }
  console.error('Request failed:', error.name);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

export default app;
