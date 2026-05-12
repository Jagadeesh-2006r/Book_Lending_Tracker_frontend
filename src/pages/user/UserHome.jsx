import React, { useState, useEffect, useContext } from 'react';
import api from '../../utils/api';
import { AuthContext } from '../../context/AuthContext';
import { Search, Filter, QrCode } from 'lucide-react';
import './UserHome.css';

const UserHome = () => {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(null);
  const [filters, setFilters] = useState({ search: '', category: '', author: '', available: '' });
  const [recentSearches, setRecentSearches] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchCategories();
    fetchBooks();
    fetchRecentSearches();
  }, []);

  const fetchRecentSearches = async () => {
    try {
      const res = await api.get('/search-history');
      setRecentSearches(res.data);
    } catch (err) { console.error('Error fetching search history:', err); }
  };

  const handleSearchSubmit = async () => {
    if (filters.search.trim() !== '') {
      try {
        await api.post('/search-history', { query: filters.search });
        fetchRecentSearches();
      } catch (err) { console.error('Error saving search:', err); }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearchSubmit();
    }
  };

  const fetchCategories = async () => {
    try { const res = await api.get('/books/categories'); setCategories(res.data); } catch (err) { console.error(err); }
  };

  const fetchBooks = async (f = filters) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (f.search) params.append('search', f.search);
      if (f.category) params.append('category', f.category);
      if (f.author) params.append('author', f.author);
      if (f.available) params.append('available', f.available);
      const res = await api.get(`/books?${params.toString()}`);
      setBooks(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    fetchBooks(newFilters);
  };

  const handleRecentSearchClick = (query) => {
    handleFilterChange('search', query);
    // Optionally trigger save if we want to bubble it up, but it's already in history
  };

  const handleBorrow = async (bookId) => {
    try {
      await api.post('/transactions/borrow', { bookId });
      alert('Book borrowed successfully! Check your email for confirmation.');
      fetchBooks();
    } catch (err) { alert(err.response?.data?.message || 'Failed to borrow book'); }
  };

  const handleReserve = async (bookId) => {
    try {
      await api.post('/reservations', { bookId });
      alert('Book reserved! You will be notified when it becomes available.');
    } catch (err) { alert(err.response?.data?.message || 'Failed to reserve book'); }
  };

  const handleShowQR = async (bookId) => {
    try { const res = await api.get(`/books/${bookId}/qr`); setShowQR(res.data); }
    catch (err) { alert('Error loading QR'); }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Discover Books</h1>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <div className="search-bar" style={{ margin: 0, flex: 1 }}>
            <Search size={20} color="var(--text-secondary)" />
            <input type="text" placeholder="Search by title or author..." value={filters.search} onChange={(e) => handleFilterChange('search', e.target.value)} onKeyDown={handleKeyDown} />
          </div>
          <button className="btn btn-primary" onClick={handleSearchSubmit}>Search</button>
        </div>
      </div>

      {/* Recent Searches */}
      {recentSearches.length > 0 && (
        <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Recent:</span>
          {recentSearches.map((query, idx) => (
            <button key={idx} onClick={() => handleRecentSearchClick(query)} className="btn glass" style={{ padding: '0.2rem 0.6rem', fontSize: '0.8rem', borderRadius: '1rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
              {query}
            </button>
          ))}
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <Filter size={18} color="var(--text-secondary)" />
        <select value={filters.category} onChange={(e) => handleFilterChange('category', e.target.value)} style={{ width: 'auto', marginBottom: 0 }}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filters.available} onChange={(e) => handleFilterChange('available', e.target.value)} style={{ width: 'auto', marginBottom: 0 }}>
          <option value="">All Books</option>
          <option value="true">Available Only</option>
        </select>
        {(filters.search || filters.category || filters.available) && (
          <button className="btn glass" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={() => { setFilters({ search: '', category: '', author: '', available: '' }); fetchBooks({ search: '', category: '', author: '', available: '' }); }}>
            Clear Filters
          </button>
        )}
      </div>

      {loading ? <p>Loading books...</p> : (
        <div className="books-grid">
          {books.map(book => (
            <div key={book.id} className="book-card glass">
              <div className="book-cover" style={{ position: 'relative' }}>
                <span>{book.title.charAt(0)}</span>
                <button onClick={() => handleShowQR(book.id)} style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', background: 'rgba(255,255,255,0.8)', border: 'none', borderRadius: '0.4rem', padding: '0.3rem', cursor: 'pointer', color: 'var(--primary-color)' }}>
                  <QrCode size={16} />
                </button>
              </div>
              <div className="book-info">
                <h3>{book.title}</h3>
                <p className="author">By {book.author}</p>
                {book.tags && <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{book.tags}</p>}
                <div className="book-meta">
                  <span className="category">{book.category}</span>
                  <span className={`availability ${book.available_quantity > 0 ? 'in-stock' : 'out-of-stock'}`}>
                    {book.available_quantity > 0 ? `${book.available_quantity} available` : 'Out of stock'}
                  </span>
                </div>
                {book.available_quantity > 0 ? (
                  <button className="btn btn-primary w-100 mt-2" onClick={() => handleBorrow(book.id)}>Borrow Book</button>
                ) : (
                  <button className="btn glass w-100 mt-2" onClick={() => handleReserve(book.id)}>Reserve Book</button>
                )}
              </div>
            </div>
          ))}
          {books.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No books found.</p>}
        </div>
      )}

      {/* QR Modal */}
      {showQR && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass" style={{ padding: '2rem', borderRadius: '1rem', textAlign: 'center', maxWidth: '320px', width: '100%' }}>
            <h3 style={{ marginBottom: '0.5rem' }}>{showQR.book.title}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.85rem' }}>Book QR Code</p>
            <img src={showQR.qrCode} alt="QR" style={{ width: '180px', height: '180px' }} />
            <div style={{ marginTop: '1.5rem' }}>
              <button className="btn btn-primary" onClick={() => setShowQR(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserHome;
