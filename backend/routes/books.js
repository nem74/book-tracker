import express from 'express';
import Book from '../models/Book.js';

const router = express.Router();

function bookFields(body = {}) {
  return Object.fromEntries(
    Object.entries(body ?? {}).filter(([field]) => ['title', 'author', 'Date', 'status'].includes(field)),
  );
}

async function createBook(req, res) {
  const book = await Book.create({ ...bookFields(req.body), ...res.locals.bookScope });
  const result = book.toObject();
  delete result.libraryId;
  res.status(201).json(result);
}

function sendBook(res, book) {
  if (!book) return res.status(404).json({ message: 'Book not found.' });
  res.json(book);
}

router.post(['/', '/author/:author', '/date/:date'], createBook);
router.get('/', async (_req, res) => {
  res.json(await Book.find(res.locals.bookScope).sort({ _id: -1 }));
});

for (const [path, field] of [['status', 'status'], ['author', 'author'], ['date', 'Date'], ['title', 'title']]) {
  router.get(`/${path}/:value`, async (req, res) => {
    res.json(await Book.find({ ...res.locals.bookScope, [field]: req.params.value }));
  });
}

router.get('/:id', async (req, res) => {
  sendBook(res, await Book.findOne({ ...res.locals.bookScope, _id: req.params.id }));
});

router.put('/title/:title', async (req, res) => {
  sendBook(res, await Book.findOneAndUpdate(
    { ...res.locals.bookScope, title: req.params.title }, bookFields(req.body), { new: true, runValidators: true },
  ));
});

router.put('/:id', async (req, res) => {
  sendBook(res, await Book.findOneAndUpdate(
    { ...res.locals.bookScope, _id: req.params.id }, bookFields(req.body), { new: true, runValidators: true },
  ));
});

router.delete('/:id', async (req, res) => {
  const book = await Book.findOneAndDelete({ ...res.locals.bookScope, _id: req.params.id });
  if (!book) return res.status(404).json({ message: 'Book not found.' });
  res.json({ message: 'Book deleted successfully.' });
});

export default router;
