import express from 'express';
import Book from '../models/Book.js';

const router = express.Router();

function bookFields(body = {}) {
  return Object.fromEntries(
    Object.entries(body ?? {}).filter(([field]) => ['title', 'author', 'Date', 'status'].includes(field)),
  );
}

async function createBook(req, res) {
  res.status(201).json(await Book.create(bookFields(req.body)));
}

function sendBook(res, book) {
  if (!book) return res.status(404).json({ message: 'Book not found.' });
  res.json(book);
}

router.post(['/', '/author/:author', '/date/:date'], createBook);
router.get('/', async (_req, res) => {
  res.json(await Book.find().sort({ _id: -1 }));
});

for (const [path, field] of [['status', 'status'], ['author', 'author'], ['date', 'Date'], ['title', 'title']]) {
  router.get(`/${path}/:value`, async (req, res) => {
    res.json(await Book.find({ [field]: req.params.value }));
  });
}

router.get('/:id', async (req, res) => {
  sendBook(res, await Book.findById(req.params.id));
});

router.put('/title/:title', async (req, res) => {
  sendBook(res, await Book.findOneAndUpdate(
    { title: req.params.title }, bookFields(req.body), { new: true, runValidators: true },
  ));
});

router.put('/:id', async (req, res) => {
  sendBook(res, await Book.findByIdAndUpdate(
    req.params.id, bookFields(req.body), { new: true, runValidators: true },
  ));
});

router.delete('/:id', async (req, res) => {
  const book = await Book.findByIdAndDelete(req.params.id);
  if (!book) return res.status(404).json({ message: 'Book not found.' });
  res.json({ message: 'Book deleted successfully.' });
});

export default router;
