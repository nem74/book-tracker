import { useEffect, useState } from 'react';

const API = '/api/books';
const statuses = {
  'to read': 'To read',
  'in progress': 'Reading',
  completed: 'Finished',
};
const emptyBook = { title: '', author: '', Date: '', status: 'to read' };

async function request(path = '', options = {}) {
  const response = await fetch(API + path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'The request failed.');
  return data;
}

export default function App() {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(emptyBook);
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    request('', { signal: controller.signal })
      .then(setBooks)
      .catch((error) => {
        if (!controller.signal.aborted) setLoadError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [reload]);

  const search = query.trim().toLowerCase();
  const visibleBooks = books.filter((book) => (
    (!status || book.status === status) &&
    [book.title, book.author, book.Date].some((value) => String(value).toLowerCase().includes(search))
  ));
  const filterStatuses = [...new Set([...Object.keys(statuses), ...books.map((book) => book.status).filter(Boolean)])];

  function reset() {
    setEditingId(null);
    setForm(emptyBook);
    setError('');
  }

  function edit(book) {
    setEditingId(book._id);
    setForm({ title: book.title, author: book.author, Date: book.Date, status: book.status || 'in progress' });
    setError('');
    document.getElementById('book-title').focus();
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const book = await request(editingId ? `/${editingId}` : '', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, Date: Number(form.Date) }),
      });
      setBooks((current) => editingId
        ? current.map((item) => item._id === editingId ? book : item)
        : [book, ...current]);
      reset();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(book) {
    if (!window.confirm(`Delete “${book.title}” from your library?`)) return;
    setBusy(true);
    setError('');
    try {
      await request(`/${book._id}`, { method: 'DELETE' });
      setBooks((current) => current.filter((item) => item._id !== book._id));
      if (editingId === book._id) reset();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <header>
        <h1>Book Tracker</h1>
        <p>Keep track of what you want to read, what you’re reading, and what you’ve finished.</p>
      </header>
      <div className="layout">
        <section className="panel">
          <h2>{editingId ? 'Edit book' : 'Add a book'}</h2>
          <form onSubmit={save}>
            <fieldset disabled={busy || loading || Boolean(loadError)}>
              <label>Title
                <input id="book-title" required value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })} />
              </label>
              <label>Author
                <input required value={form.author}
                  onChange={(event) => setForm({ ...form, author: event.target.value })} />
              </label>
              <label>Publication year
                <input required type="number" step="1" value={form.Date}
                  onChange={(event) => setForm({ ...form, Date: event.target.value })} />
              </label>
              <label>Reading status
                <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                  {filterStatuses.map((value) => <option key={value} value={value}>{statuses[value] || value}</option>)}
                </select>
              </label>
              <div className="actions">
                <button className="primary" type="submit">{editingId ? 'Save changes' : 'Add book'}</button>
                {editingId && <button type="button" onClick={reset}>Cancel</button>}
              </div>
            </fieldset>
          </form>
          {error && <p className="error" role="alert">{error}</p>}
        </section>
        <section className="library">
          <h2>My library</h2>
          <div className="filters">
            <label>Search books
              <input type="search" placeholder="Title, author, or year" value={query}
                onChange={(event) => setQuery(event.target.value)} />
            </label>
            <label>Filter by status
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="">All statuses</option>
                {filterStatuses.map((value) => <option key={value} value={value}>{statuses[value] || value}</option>)}
              </select>
            </label>
          </div>
          {loading && <p role="status">Loading books…</p>}
          {loadError && (
            <div role="alert">
              <p className="error">Couldn’t load books. {loadError}</p>
              <button onClick={() => { setLoadError(''); setLoading(true); setReload(reload + 1); }}>Retry</button>
            </div>
          )}
          {!loading && !loadError && visibleBooks.length === 0 && (
            <p>{books.length ? 'No books match your filters.' : 'Your library is empty. Add your first book.'}</p>
          )}
          <ul className="books">
            {visibleBooks.map((book) => (
              <li className="panel book" key={book._id}>
                <div>
                  <span className="status">{statuses[book.status] || book.status}</span>
                  <h3>{book.title}</h3>
                  <p>{book.author} · {book.Date}</p>
                </div>
                <div className="actions">
                  <button disabled={busy} onClick={() => edit(book)} aria-label={`Edit ${book.title}`}>Edit</button>
                  <button disabled={busy} onClick={() => remove(book)} aria-label={`Delete ${book.title}`}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
