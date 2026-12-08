import { useEffect, useRef, useState } from 'react';

const API = '/api/books';
const statuses = {
  'to read': 'To read',
  'in progress': 'Reading',
  completed: 'Finished',
};
const overview = [['', 'All books'], ...Object.entries(statuses)];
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
  const [formOpen, setFormOpen] = useState(false);
  const dialog = useRef(null);
  const library = useRef(null);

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

  function showForm() {
    setError('');
    dialog.current.showModal();
    setFormOpen(true);
  }

  function filterByStatus(value) {
    setStatus(value);
    library.current.scrollIntoView({ block: 'nearest' });
  }

  function reset() {
    setFormOpen(false);
    setEditingId(null);
    setForm(emptyBook);
    setError('');
  }

  function edit(book) {
    setEditingId(book._id);
    setForm({ title: book.title, author: book.author, Date: book.Date, status: book.status || 'in progress' });
    setError('');
    showForm();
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
      dialog.current.close();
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

  async function markFinished(book) {
    setBusy(true);
    setError('');
    try {
      const updated = await request(`/${book._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' }),
      });
      setBooks((current) => current.map((item) => item._id === updated._id ? updated : item));
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  const reading = books.filter((book) => book.status === 'in progress');

  return (
    <main>
      <header className="page-header">
        <h1><span aria-hidden="true">📖</span> Book Tracker</h1>
        <button className="primary" disabled={busy || loading || Boolean(loadError)} onClick={showForm}>
          <span aria-hidden="true">＋</span> Add book
        </button>
      </header>

      <section className="overview" aria-label="Reading overview">
        {overview.map(([value, label]) => (
          <button key={value} disabled={loading || Boolean(loadError)}
            aria-pressed={status === value} onClick={() => filterByStatus(value)}>
            <span>{label}</span>
            <strong>{loading || loadError ? '—' : value ? books.filter((book) => book.status === value).length : books.length}</strong>
          </button>
        ))}
      </section>

      {reading.length > 0 && (
        <section className="reading" aria-labelledby="reading-title">
          <h2 id="reading-title">Currently reading</h2>
          <ul className="reading-grid">
            {reading.map((book) => (
              <li key={book._id} className="reading-card">
                <div className="cover" aria-hidden="true">{book.title}</div>
                <div className="book-details">
                  <h3>{book.title}</h3>
                  <p>{book.author}</p>
                </div>
                <button disabled={busy} onClick={() => markFinished(book)}>Mark finished</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="library" ref={library} aria-labelledby="library-title">
        <h2 id="library-title">My library</h2>
        <div className="filters">
          <input aria-label="Search books" type="search" placeholder="Search by title, author, or year" value={query}
            onChange={(event) => setQuery(event.target.value)} />
          <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All statuses</option>
            {filterStatuses.map((value) => <option key={value} value={value}>{statuses[value] || value}</option>)}
          </select>
        </div>
        {loading && <p role="status">Loading books…</p>}
        {loadError && (
          <div role="alert">
            <p className="error">Couldn’t load books. {loadError}</p>
            <button onClick={() => { setLoadError(''); setLoading(true); setReload(reload + 1); }}>Retry</button>
          </div>
        )}
        {!loading && !loadError && visibleBooks.length === 0 && (
          <p className="empty">{books.length ? 'No books match your filters.' : 'Your library is empty. Add your first book.'}</p>
        )}
        {error && !formOpen && <p className="error" role="alert">{error}</p>}
        {visibleBooks.length > 0 && (
          <div className="table-wrap">
            <table aria-label="My library">
              <thead><tr>{['Title', 'Author', 'Year', 'Status', 'Actions'].map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
              <tbody>
                {visibleBooks.map((book) => (
                  <tr key={book._id}>
                    <th scope="row">{book.title}</th>
                    <td>{book.author}</td>
                    <td>{book.Date}</td>
                    <td><span className="status" data-status={book.status}>{statuses[book.status] || book.status}</span></td>
                    <td>
                      <div className="actions row-actions">
                        <button disabled={busy} onClick={() => edit(book)} aria-label={`Edit ${book.title}`}>Edit</button>
                        <button disabled={busy} onClick={() => remove(book)} aria-label={`Delete ${book.title}`}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <dialog ref={dialog} aria-labelledby="book-form-title" onClose={reset}
        onCancel={(event) => { if (busy) event.preventDefault(); }}>
        <h2 id="book-form-title">{editingId ? 'Edit book' : 'Add a book'}</h2>
        <form onSubmit={save}>
          <fieldset disabled={busy || loading || Boolean(loadError)}>
            <label>Title
              <input id="book-title" autoFocus required value={form.title}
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
              <button type="button" onClick={() => dialog.current.close()}>Cancel</button>
            </div>
          </fieldset>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
      </dialog>
    </main>
  );
}
