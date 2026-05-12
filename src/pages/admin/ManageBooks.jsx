import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Plus, Edit, Trash2, QrCode, Settings } from 'lucide-react';

const ManageBooks = () => {
  const [books, setBooks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showQR, setShowQR] = useState(null);
  const [showFineConfig, setShowFineConfig] = useState(false);
  const [finePerDay, setFinePerDay] = useState(1);
  const [formData, setFormData] = useState({ id: null, title: '', author: '', category: '', quantity: 1, tags: '' });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => { fetchBooks(); fetchFineConfig(); }, []);

  const fetchBooks = async () => {
    try { const res = await api.get('/books'); setBooks(res.data); } catch (err) { console.error(err); }
  };

  const fetchFineConfig = async () => {
    try { const res = await api.get('/fines/config'); setFinePerDay(res.data.fine_per_day); } catch (err) { console.error(err); }
  };

  const handleQR = async (bookId) => {
    try { const res = await api.get(`/books/${bookId}/qr`); setShowQR(res.data); } catch (err) { alert('Error generating QR'); }
  };

  const handleAddClick = () => {
    setIsEditing(false);
    setFormData({ id: null, title: '', author: '', category: '', quantity: 1, tags: '' });
    setShowModal(true);
  };

  const handleEditClick = (book) => {
    setIsEditing(true);
    setFormData({ ...book, tags: book.tags || '' });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this book?')) {
      try { await api.delete(`/books/${id}`); fetchBooks(); } catch (err) { alert(err.response?.data?.message || 'Error'); }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) { await api.put(`/books/${formData.id}`, formData); }
      else { await api.post('/books', formData); }
      setShowModal(false); fetchBooks();
    } catch (err) { alert(err.response?.data?.message || 'Error saving book'); }
  };

  const handleFineConfigSave = async () => {
    try { await api.put('/fines/config', { fine_per_day: finePerDay }); setShowFineConfig(false); alert('Fine config updated!'); }
    catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Manage Books</h1>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn glass" onClick={() => setShowFineConfig(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Settings size={18} /> Fine Config
          </button>
          <button className="btn btn-primary" onClick={handleAddClick} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={20} /> Add Book
          </button>
        </div>
      </div>

      <div className="table-container glass">
        <table>
          <thead>
            <tr><th>Title</th><th>Author</th><th>Category</th><th>Tags</th><th>Total</th><th>Available</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {books.map(book => (
              <tr key={book.id}>
                <td>{book.title}</td>
                <td>{book.author}</td>
                <td>{book.category}</td>
                <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{book.tags}</td>
                <td>{book.quantity}</td>
                <td>
                  <span style={{ color: book.available_quantity <= 2 ? 'var(--warning-color)' : 'var(--success-color)', fontWeight: 600 }}>
                    {book.available_quantity}
                  </span>
                </td>
                <td style={{ display: 'flex', gap: '0.25rem' }}>
                  <button className="btn" style={{ background: 'transparent', color: 'var(--primary-color)', padding: '0.4rem' }} onClick={() => handleQR(book.id)}><QrCode size={18} /></button>
                  <button className="btn" style={{ background: 'transparent', color: 'var(--warning-color)', padding: '0.4rem' }} onClick={() => handleEditClick(book)}><Edit size={18} /></button>
                  <button className="btn" style={{ background: 'transparent', color: 'var(--danger-color)', padding: '0.4rem' }} onClick={() => handleDelete(book.id)}><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass" style={{ padding: '2rem', borderRadius: '1rem', width: '100%', maxWidth: '500px' }}>
            <h2>{isEditing ? 'Edit Book' : 'Add New Book'}</h2>
            <form onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
              {[['Title', 'title', 'text'], ['Author', 'author', 'text'], ['Category', 'category', 'text'], ['Tags (comma separated)', 'tags', 'text']].map(([label, key, type]) => (
                <div className="form-group" key={key}>
                  <label>{label}</label>
                  <input type={type} value={formData[key]} onChange={(e) => setFormData({ ...formData, [key]: e.target.value })} required={key === 'title' || key === 'author'} />
                </div>
              ))}
              <div className="form-group">
                <label>Total Quantity</label>
                <input required type="number" min="1" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })} />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn glass w-100" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary w-100">{isEditing ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Modal */}
      {showQR && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1001 }}>
          <div className="glass" style={{ padding: '2rem', borderRadius: '1rem', textAlign: 'center', maxWidth: '360px', width: '100%' }}>
            <h3 style={{ marginBottom: '0.5rem' }}>{showQR.book.title}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>Scan to issue/return this book</p>
            <img src={showQR.qrCode} alt="QR Code" style={{ width: '200px', height: '200px', borderRadius: '0.5rem' }} />
            <div style={{ marginTop: '1.5rem' }}>
              <a href={showQR.qrCode} download={`book-${showQR.book.id}-qr.png`} className="btn btn-primary" style={{ display: 'inline-block', marginRight: '0.75rem' }}>Download</a>
              <button className="btn glass" onClick={() => setShowQR(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Fine Config Modal */}
      {showFineConfig && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1001 }}>
          <div className="glass" style={{ padding: '2rem', borderRadius: '1rem', maxWidth: '360px', width: '100%' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Fine Configuration</h3>
            <div className="form-group">
              <label>Fine Amount Per Day ($)</label>
              <input type="number" min="0" step="0.5" value={finePerDay} onChange={(e) => setFinePerDay(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button className="btn glass w-100" onClick={() => setShowFineConfig(false)}>Cancel</button>
              <button className="btn btn-primary w-100" onClick={handleFineConfigSave}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBooks;
