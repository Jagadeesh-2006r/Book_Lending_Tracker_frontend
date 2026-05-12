import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Book, Users, Clock, AlertCircle, Trophy, AlertTriangle } from 'lucide-react';
import './AdminDashboard.css';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAnalytics(); }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/analytics');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="page-container"><p>Loading analytics...</p></div>;
  if (!data) return <div className="page-container"><p>Failed to load analytics.</p></div>;

  const { stats, mostBorrowed, monthlyTrend, topReaders, lowStock } = data;

  return (
    <div className="page-container">
      <div className="page-header"><h1>Analytics Dashboard</h1></div>

      {/* Low Stock Alerts */}
      {lowStock.length > 0 && (
        <div style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid var(--warning-color)', borderRadius: '0.75rem', padding: '1rem 1.5rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <AlertTriangle size={20} color="var(--warning-color)" />
          <strong style={{ color: 'var(--warning-color)' }}>Low Stock Alert:</strong>
          {lowStock.map(b => (
            <span key={b.id} style={{ background: 'rgba(245,158,11,0.2)', padding: '2px 10px', borderRadius: '1rem', fontSize: '0.85rem' }}>
              {b.title} ({b.available_quantity} left)
            </span>
          ))}
        </div>
      )}

      {/* Stat Cards */}
      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        {[
          { label: 'Total Users', value: stats.totalUsers, icon: <Users size={24} />, cls: 'users-icon' },
          { label: 'Total Books', value: stats.totalBooks, icon: <Book size={24} />, cls: 'books-icon' },
          { label: 'Issued Books', value: stats.issuedBooks, icon: <Clock size={24} />, cls: 'issues-icon' },
          { label: 'Unpaid Fines', value: `Rs. ${stats.unpaidFines.toFixed(2)}`, icon: <AlertCircle size={24} />, cls: 'fines-icon' },
        ].map(s => (
          <div key={s.label} className="stat-card glass">
            <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
            <div className="stat-info"><p>{s.label}</p><h2>{s.value}</h2></div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>

        {/* Monthly Trend */}
        <div className="glass" style={{ padding: '1.5rem', borderRadius: '1rem' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Monthly Borrowing Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
              <YAxis tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
              <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '0.5rem' }} />
              <Line type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={2} dot={{ fill: '#4f46e5' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Most Borrowed */}
        <div className="glass" style={{ padding: '1.5rem', borderRadius: '1rem' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Most Borrowed Books</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={mostBorrowed} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
              <YAxis dataKey="title" type="category" width={100} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
              <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '0.5rem' }} />
              <Bar dataKey="borrow_count" radius={[0, 4, 4, 0]}>
                {mostBorrowed.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="glass" style={{ padding: '1.5rem', borderRadius: '1rem', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Trophy size={20} color="#f59e0b" /> Top Reader Leaderboard
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {topReaders.map((reader, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1rem', background: 'rgba(0,0,0,0.05)', borderRadius: '0.5rem' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: i === 0 ? '#f59e0b' : i === 1 ? '#94a3b8' : i === 2 ? '#b45309' : 'var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem', color: i < 3 ? 'white' : 'var(--text-secondary)', flexShrink: 0 }}>
                {i + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{reader.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{reader.email}</div>
              </div>
              <div style={{ fontWeight: 700, color: 'var(--primary-color)' }}>{reader.borrow_count} books</div>
            </div>
          ))}
          {topReaders.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No borrowing activity yet.</p>}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
