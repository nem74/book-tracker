import { useEffect, useState } from 'react';
import axios from 'axios';


const API = 'http://localhost:5000/books';

export default function App() {
  const [books, setBooks] = useState([])
  const [editingBook, setEditingBook] = useState(null);
  const [filter, setFilter] = useState({ author: '', date: '', title: '', status: ''  });
  const [form, setform] = useState({ title: '', author: '', date: '', status: ''  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  //fetch books
  useEffect(() => {
    fetchbooks();
  }, []);

  const fetchbooks = async () => {
    setLoading(true);
    try {
      const response = await axios.get(API);
      setBooks(response.data);
    } catch (err) {
      setError('Error fetching books');
    } finally {
      setLoading(false);
    }
  };

  //add book
  const handleAddBook = async () => {
    if (!form.title || !form.author || !form.date) {
      setError('required ');
      setloading(true);
      try {
        const response = await axios.post(`${API}/author/${form.author}`, form);
        setBooks(prev =>[...prev, res.data]);
        setform({ title: '', author: '', date: '', status: ''  });
        setError('');
      } catch (err) {
        setError('Error adding book');
      } finally {
        setLoading(false);
    };
  }
  }