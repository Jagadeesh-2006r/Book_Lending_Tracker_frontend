import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { FileText, BookOpen, Clock } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const MyBooks = () => {
  const [transactions, setTransactions] = useState([]);
  const [fines, setFines] = useState([]);
  const [dueDates, setDueDates] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('current');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [txRes, fineRes, dueRes, resRes] = await Promise.all([
        api.get('/transactions'),
        api.get('/fines'),
        api.get('/transactions/due-dates'),
        api.get('/reservations'),
      ]);
      setTransactions(txRes.data);
      setFines(fineRes.data);
      setDueDates(dueRes.data);
      setReservations(resRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleReturn = async (transactionId) => {
    if (window.confirm('Return this book?')) {
      try { await api.post('/transactions/return', { transactionId }); alert('Book returned!'); fetchData(); }
      catch (err) { alert(err.response?.data?.message || 'Error'); }
    }
  };

  const handleCancelReservation = async (id) => {
    try { await api.delete(`/reservations/${id}`); fetchData(); }
    catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('My Borrowing History', 14, 20);
    autoTable(doc, {
      startY: 30,
      head: [['Book', 'Issue Date', 'Due Date', 'Return Date', 'Status']],
      body: transactions.map(t => [
        t.book_title,
        new Date(t.issue_date).toLocaleDateString(),
        new Date(t.due_date).toLocaleDateString(),
        t.return_date ? new Date(t.return_date).toLocaleDateString() : '-',
        t.status,
      ]),
    });
    if (fines.length > 0) {
      doc.addPage();
      doc.text('My Fines', 14, 20);
      autoTable(doc, {
        startY: 30,
        head: [['Book', 'Amount', 'Status']],
        body: fines.map(f => [f.book_title, `Rs. ${parseFloat(f.amount).toFixed(2)}`, f.paid_status]),
      });
    }
    doc.save('my-library-report.pdf');
  };

  // Calendar tile highlighting
  const dueDateSet = new Set(dueDates.map(d => new Date(d.due_date).toDateString()));
  const overdueDateSet = new Set(dueDates.filter(d => new Date(d.due_date) < new Date()).map(d => new Date(d.due_date).toDateString()));

  const tileClassName = ({ date }) => {
    const ds = date.toDateString();
    if (overdueDateSet.has(ds)) return 'overdue-tile';
    if (dueDateSet.has(ds)) return 'due-tile';
    return null;
  };

  const activeBooks = transactions.filter(t => t.status === 'ISSUED');
  const pastBooks = transactions.filter(t => t.status === 'RETURNED');
  const totalFines = fines.filter(f => f.paid_status === 'UNPAID').reduce((s, f) => s + parseFloat(f.amount), 0);

  const tabs = [
    { key: 'current', label: 'Current', icon: <BookOpen size={16} /> },
    { key: 'history', label: 'History', icon: <Clock size={16} /> },
    { key: 'calendar', label: 'Calendar', icon: <Clock size={16} /> },
    { key: 'reservations', label: 'Reservations', icon: <BookOpen size={16} /> },
  ];

  if (loading) return <div className="page-container"><p>Loading...</p></div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>My Library</h1>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {totalFines > 0 && (
            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid var(--danger-color)', color: 'var(--danger-color)', padding: '0.4rem 0.9rem', borderRadius: '0.5rem', fontSize: '0.9rem' }}>
              Pending fines: Rs. {totalFines.toFixed(2)}
            </div>
          )}
          <button className="btn glass" onClick={exportPDF} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={16} /> Export PDF
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0' }}>
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.6rem 1.2rem', background: 'none', border: 'none', borderBottom: activeTab === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent', color: activeTab === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)', fontWeight: activeTab === tab.key ? 600 : 400, cursor: 'pointer', fontSize: '0.9rem', marginBottom: '-1px' }}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Current Books */}
      {activeTab === 'current' && (
        <>
          {activeBooks.length > 0 ? (
            <div className="books-grid">
              {activeBooks.map(t => {
                const isOverdue = new Date() > new Date(t.due_date);
                return (
                  <div key={t.id} className="book-card glass" style={{ border: isOverdue ? '1px solid var(--danger-color)' : '' }}>
                    <div className="book-cover"><span>{t.book_title.charAt(0)}</span></div>
                    <div className="book-info">
                      <h3>{t.book_title}</h3>
                      <p className="author">Issued: {new Date(t.issue_date).toLocaleDateString()}</p>
                      <p className="author" style={{ color: isOverdue ? 'var(--danger-color)' : 'var(--text-secondary)' }}>
                        Due: {new Date(t.due_date).toLocaleDateString()} {isOverdue && '⚠️ Overdue'}
                      </p>
                      <button className="btn w-100 mt-2" style={{ background: 'var(--success-color)', color: 'white' }} onClick={() => handleReturn(t.id)}>Return Book</button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : <p style={{ color: 'var(--text-secondary)' }}>No books currently borrowed.</p>}
        </>
      )}

      {/* History Timeline */}
      {activeTab === 'history' && (
        <div style={{ maxWidth: '700px' }}>
          {pastBooks.length > 0 ? pastBooks.map((t, i) => {
            const fine = fines.find(f => f.transaction_id === t.id);
            return (
              <div key={t.id} style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: 'var(--primary-color)', flexShrink: 0, marginTop: '4px' }} />
                  {i < pastBooks.length - 1 && <div style={{ width: '2px', flex: 1, background: 'var(--border-color)', marginTop: '4px' }} />}
                </div>
                <div className="glass" style={{ flex: 1, padding: '1rem 1.25rem', borderRadius: '0.75rem', marginBottom: i < pastBooks.length - 1 ? '0' : '0' }}>
                  <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{t.book_title}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                    <span>📅 Borrowed: {new Date(t.issue_date).toLocaleDateString()}</span>
                    <span>✅ Returned: {new Date(t.return_date).toLocaleDateString()}</span>
                    {fine && <span style={{ color: fine.paid_status === 'PAID' ? 'var(--success-color)' : 'var(--danger-color)' }}>💰 Fine: Rs. {parseFloat(fine.amount).toFixed(2)} ({fine.paid_status})</span>}
                  </div>
                </div>
              </div>
            );
          }) : <p style={{ color: 'var(--text-secondary)' }}>No past reads yet.</p>}
        </div>
      )}

      {/* Calendar */}
      {activeTab === 'calendar' && (
        <div style={{ maxWidth: '500px' }}>
          <style>{`.due-tile { background: rgba(79,70,229,0.2) !important; border-radius: 0.4rem; } .overdue-tile { background: rgba(239,68,68,0.25) !important; border-radius: 0.4rem; }`}</style>
          <Calendar tileClassName={tileClassName} />
          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem', fontSize: '0.85rem' }}>
            <span><span style={{ display: 'inline-block', width: '12px', height: '12px', background: 'rgba(79,70,229,0.3)', borderRadius: '2px', marginRight: '6px' }} />Due date</span>
            <span><span style={{ display: 'inline-block', width: '12px', height: '12px', background: 'rgba(239,68,68,0.3)', borderRadius: '2px', marginRight: '6px' }} />Overdue</span>
          </div>
          {dueDates.length > 0 && (
            <div style={{ marginTop: '1.5rem' }}>
              <h3 style={{ marginBottom: '1rem' }}>Upcoming Returns</h3>
              {dueDates.map(d => {
                const isOverdue = new Date(d.due_date) < new Date();
                return (
                  <div key={d.id} className="glass" style={{ padding: '0.75rem 1rem', borderRadius: '0.5rem', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: isOverdue ? '1px solid var(--danger-color)' : '' }}>
                    <span style={{ fontWeight: 500 }}>{d.book_title}</span>
                    <span style={{ fontSize: '0.85rem', color: isOverdue ? 'var(--danger-color)' : 'var(--text-secondary)' }}>
                      {isOverdue ? '⚠️ ' : '📅 '}{new Date(d.due_date).toLocaleDateString()}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Reservations */}
      {activeTab === 'reservations' && (
        <div>
          {reservations.length > 0 ? (
            <div className="table-container glass">
              <table>
                <thead><tr><th>Book</th><th>Reserved On</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {reservations.map(r => (
                    <tr key={r.id}>
                      <td>{r.book_title}</td>
                      <td>{new Date(r.reserved_at).toLocaleDateString()}</td>
                      <td>
                        <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem', background: r.status === 'NOTIFIED' ? 'rgba(16,185,129,0.2)' : r.status === 'PENDING' ? 'rgba(245,158,11,0.2)' : 'rgba(100,100,100,0.2)', color: r.status === 'NOTIFIED' ? 'var(--success-color)' : r.status === 'PENDING' ? 'var(--warning-color)' : 'var(--text-secondary)' }}>
                          {r.status}
                        </span>
                      </td>
                      <td>
                        {(r.status === 'PENDING' || r.status === 'NOTIFIED') && (
                          <button className="btn" style={{ background: 'transparent', color: 'var(--danger-color)', padding: '0.3rem 0.6rem', fontSize: '0.85rem' }} onClick={() => handleCancelReservation(r.id)}>Cancel</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p style={{ color: 'var(--text-secondary)' }}>No active reservations.</p>}
        </div>
      )}
    </div>
  );
};

export default MyBooks;
