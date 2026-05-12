import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { User, Mail, Shield, CheckCircle, Clock } from 'lucide-react';
import api from '../../utils/api';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [history, setHistory] = useState([]);
  const [fines, setFines] = useState([]);

  useEffect(() => {
    api.get('/transactions').then(r => setHistory(r.data.filter(t => t.status === 'RETURNED'))).catch(() => {});
    api.get('/fines').then(r => setFines(r.data)).catch(() => {});
  }, []);

  const fields = [
    { icon: <User size={20} />, label: 'Full Name', value: user?.name },
    { icon: <Mail size={20} />, label: 'Email Address', value: user?.email },
    { icon: <Shield size={20} />, label: 'Role', value: user?.role },
    { icon: <CheckCircle size={20} />, label: 'Account Status', value: 'ACTIVE' },
  ];

  return (
    <div className="page-container">
      <div className="page-header"><h1>My Profile</h1></div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
        {/* Profile Card */}
        <div className="glass" style={{ borderRadius: '1rem', padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.4rem' }}>{user?.name}</h2>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{user?.email}</p>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {fields.map(({ icon, label, value }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ color: 'var(--primary-color)', flexShrink: 0 }}>{icon}</div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '2px' }}>{label}</div>
                  <div style={{ fontWeight: 500 }}>{value}</div>
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ color: 'var(--primary-color)', flexShrink: 0 }}><Clock size={20} /></div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '2px' }}>Total Books Borrowed</div>
                <div style={{ fontWeight: 500 }}>{history.length}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Borrowing History Timeline */}
        <div className="glass" style={{ borderRadius: '1rem', padding: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Borrowing History</h3>
          {history.length > 0 ? (
            <div style={{ maxHeight: '400px', overflowY: 'auto', paddingRight: '0.5rem' }}>
              {history.map((t, i) => {
                const fine = fines.find(f => f.transaction_id === t.id);
                return (
                  <div key={t.id} style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--primary-color)', flexShrink: 0, marginTop: '4px' }} />
                      {i < history.length - 1 && <div style={{ width: '2px', flex: 1, background: 'var(--border-color)', marginTop: '4px' }} />}
                    </div>
                    <div style={{ flex: 1, paddingBottom: '0.75rem' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{t.book_title}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        {new Date(t.issue_date).toLocaleDateString()} → {new Date(t.return_date).toLocaleDateString()}
                      </div>
                      {fine && (
                        <div style={{ fontSize: '0.8rem', marginTop: '2px', color: fine.paid_status === 'PAID' ? 'var(--success-color)' : 'var(--danger-color)' }}>
                          Fine: Rs. {parseFloat(fine.amount).toFixed(2)} ({fine.paid_status})
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : <p style={{ color: 'var(--text-secondary)' }}>No borrowing history yet.</p>}
        </div>
      </div>
    </div>
  );
};

export default Profile;
