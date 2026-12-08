import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import bookRoutes from './routes/books.js';

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)), quiet: true });

const app = express();
if (process.env.CLIENT_ORIGIN) app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
app.use(express.json());
app.use('/api/books', bookRoutes);
app.use('/api', (_req, res) => res.status(404).json({ message: 'Endpoint not found.' }));
app.use(express.static(fileURLToPath(new URL('../frontend/dist', import.meta.url))));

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

const port = process.env.PORT || 5000;
try {
  await mongoose.connect(process.env.MONGO_URI);
  app.listen(port, () => console.log(`Book Tracker is listening on port ${port}`));
} catch (error) {
  console.error('Could not connect to MongoDB. Check MONGO_URI and database access.', error.name);
  process.exitCode = 1;
}
