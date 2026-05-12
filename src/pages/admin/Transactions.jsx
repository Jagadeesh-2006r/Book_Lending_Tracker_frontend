import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { RefreshCw } from 'lucide-react';

const AdminTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const res = await api.get('/transactions');
      setTransactions(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleReturn = async (transactionId) => {
    if (window.confirm("Mark this book as returned?")) {
      try {
        await api.post('/transactions/return', { transactionId });
        alert("Book returned successfully");
        fetchTransactions();
      } catch (err) {
        alert(err.response?.data?.message || 'Error returning book');
      }
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Transactions</h1>
        <button className="btn" onClick={fetchTransactions} style={{ background: 'var(--primary-color)', color: 'white' }}>
          <RefreshCw size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '5px' }} />
          Refresh
        </button>
      </div>

      {loading ? (
        <p>Loading transactions...</p>
      ) : (
        <div className="table-container glass">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Book</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(t => (
                <tr key={t.id}>
                  <td>{t.user_name} ({t.user_email})</td>
                  <td>{t.book_title}</td>
                  <td>{new Date(t.issue_date).toLocaleDateString()}</td>
                  <td>{new Date(t.due_date).toLocaleDateString()}</td>
                  <td>
                    <span className={`category`} style={{ background: t.status === 'RETURNED' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)', color: t.status === 'RETURNED' ? '#10b981' : '#f59e0b' }}>
                      {t.status}
                    </span>
                  </td>
                  <td>
                    {t.status === 'ISSUED' ? (
                      <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleReturn(t.id)}>
                        Mark Returned
                      </button>
                    ) : (
                      <span style={{ color: 'var(--text-secondary)' }}>Returned on {new Date(t.return_date).toLocaleDateString()}</span>
                    )}
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No transactions found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminTransactions;
