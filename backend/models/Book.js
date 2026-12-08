import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
  libraryId: { type: String, index: true, select: false, immutable: true },
  title: { type: String, required: true, trim: true },
  author: { type: String, required: true, trim: true },
  Date: {
    type: Number,
    required: true,
    validate: { validator: Number.isInteger, message: 'Publication year must be a whole number.' },
  },
  status: { type: String, default: 'in progress', trim: true },
});

export default mongoose.model('Book', bookSchema);
