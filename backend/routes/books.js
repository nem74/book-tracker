import express from "express";
import Book from "../models/Book.js";

const router = express.Router();

// post a new book
router.post("/", async (req, res) => {
    const {title, author, Date, status} = req.body;
    const book = await Book.create(req.body);
    res.status(201).json(book);
    try {
    } catch (error) {
        res.status(409).json({ message: error.message });
    }
});

// get all books
router.get("/", async (req, res) => {
    const books = await Book.find({});
    res.status(200).json(books);
    try {
    }   catch (error) {         
        res.status(404).json({ message: error.message });
    }   
});

// get a single book by id
router.get("/:id", async (req, res) => {
    const book = await Book.findById(req.params.id);
    res.status(200).json(book);
    try {
    } catch (error) {
        res.status(404).json({ message: error.message });
    }   
});

// delete a book by id
router.delete("/:id", async (req, res) => {
    await Book.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Book deleted successfully" });
    try {
    } catch (error) {
        res.status(404).json({ message: error.message });
    }
});
// update a book by id
router.put("/:id", async (req, res) => {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json(book); 
    try {
    } catch (error) {
        res.status(409).json({ message: error.message });
    }
});

//get books by status
router.get("/status/:status", async (req, res) => {
    const books = await Book.find({ status: req.params.status });   
    res.status(200).json(books);
    try {
    } catch (error) {
        res.status(404).json({ message: error.message });
    }
});

//get books by author
router.get("/author/:author", async (req, res) => {
    const books = await Book.find({ author: req.params.author });
    res.status(200).json(books);
    try {
    } catch (error) {
        res.status(404).json({ message: error.message });
    }   
});
 
//get books by date
router.get("/date/:date", async (req, res) => {
    const books = await Book.find({ Date: req.params.date });   
    res.status(200).json(books);
    try {
    }   
     catch (error) {
        res.status(404).json({ message: error.message });
    }
});

//get books by title
router.get("/title/:title", async (req, res) => {
    const books = await Book.find({ title: req.params.title }); 
    res.status(200).json(books);
    try {
    }
        catch (error) {
        res.status(404).json({ message: error.message });
    }
});

//Update by tittle
router.put("/title/:title", async (req, res) => {
    const book = await Book.findOneAndUpdate({ title: req.params.title }, req.body, { new: true });
    res.status(200).json(book);
    try {
    } catch (error) {
        res.status(409).json({ message: error.message });
    }
});

//post by author
router.post("/author/:author", async (req, res) => {
    const book = await Book.create(req.body);
    res.status(201).json(book);
    try {
    } catch (error) {
        res.status(409).json({ message: error.message });
    }   
});

//post by date
router.post("/date/:date", async (req, res) => {
    const book = await Book.create(req.body);
    res.status(201).json(book);
    try {
    }
        catch (error) {
        res.status(409).json({ message: error.message });
    }
});
export default router;