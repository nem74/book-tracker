import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectdb from './db.js';
import userRoutes from './routes/books.js';

dotenv.config();
console.log("MONGO_URI" ,process.env.MONGO_URI);
connectdb();


const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/books', userRoutes);



const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});