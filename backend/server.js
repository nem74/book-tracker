import express from 'express';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import app from './app.js';
import connectDB from './db.js';

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)), quiet: true });
app.use(express.static(fileURLToPath(new URL('../frontend/dist', import.meta.url))));

const port = process.env.PORT || 5000;
try {
  await connectDB();
  app.listen(port, () => console.log(`Book Tracker is listening on port ${port}`));
} catch (error) {
  console.error('Could not connect to MongoDB. Check MONGO_URI and database access.', error.name);
  process.exitCode = 1;
}
