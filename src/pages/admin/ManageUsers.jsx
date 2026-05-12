import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Plus, Edit, Trash2, Eye, EyeOff, Copy } from 'lucide-react';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showCredentials, setShowCredentials] = useState(null); // { name, email, password }
  const [formData, setFormData] = useState({ id: null, name: '', email: '', password: '', role: 'USER', status: 'ACTIVE' });
  const [isEditing, setIsEditing] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [copied, setCopied] = useState('');

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (err) { console.error(err); }
  };

  const handleAddClick = () => {
    setIsEditing(false);
    setFormData({ id: null, name: '', email: '', password: '', role: 'USER', status: 'ACTIVE' });
    setShowPass(false);
    setShowModal(true);
  };

  const handleEditClick = (user) => {
    setIsEditing(true);
    setFormData({ ...user, password: '' });
    setShowPass(false);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await api.delete(`/users/${id}`);
        fetchUsers();
      } catch (err) { alert(err.response?.data?.message || 'Error deleting user'); }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await api.put(`/users/${formData.id}`, formData);
        setShowModal(false);
        fetchUsers();
      } else {
        await api.post('/users', formData);
        setShowModal(false);
        fetchUsers();
        setShowCredentials({ name: formData.name, email: formData.email, password: formData.password });
      }
    } catch (err) { alert(err.response?.data?.message || 'Error saving user'); }
  };

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(''), 2000);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Manage Users</h1>
        <button className="btn btn-primary" onClick={handleAddClick}>
          <Plus size={20} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '5px' }} />
          Add User
        </button>
      </div>

      <div className="table-container glass">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td><span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem', background: user.role === 'ADMIN' ? 'rgba(139,92,246,0.2)' : 'rgba(59,130,246,0.2)', color: user.role === 'ADMIN' ? '#a78bfa' : '#60a5fa' }}>{user.role}</span></td>
                <td><span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem', background: user.status === 'ACTIVE' ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)', color: user.status === 'ACTIVE' ? '#4ade80' : '#f87171' }}>{user.status}</span></td>
                <td>{new Date(user.created_at).toLocaleDateString()}</td>
                <td>
                  <button className="btn" style={{ background: 'transparent', color: 'var(--warning-color)' }} onClick={() => handleEditClick(user)}><Edit size={18} /></button>
                  <button className="btn" style={{ background: 'transparent', color: 'var(--danger-color)' }} onClick={() => handleDelete(user.id)}><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit User Modal */}
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass" style={{ padding: '2rem', borderRadius: '1rem', width: '100%', maxWidth: '480px' }}>
            <h2>{isEditing ? 'Edit User' : 'Add New User'}</h2>
            <form onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
              <div className="form-group">
                <label>Name</label>
                <input required type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Full name" />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input required type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="user@example.com" />
              </div>
              <div className="form-group">
                <label>{isEditing ? 'New Password (leave blank to keep)' : 'Password'}</label>
                <div style={{ position: 'relative' }}>
                  <input
                    required={!isEditing}
                    type={showPass ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder={isEditing ? 'Leave blank to keep current' : 'Set a password'}
                    style={{ paddingRight: '2.5rem' }}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label>Role</label>
                <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                  <option value="USER">User</option>
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn glass w-100" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary w-100">{isEditing ? 'Update' : 'Create User'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Credentials Modal */}
      {showCredentials && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1001 }}>
          <div className="glass" style={{ padding: '2rem', borderRadius: '1rem', width: '100%', maxWidth: '420px', textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🎉</div>
            <h2 style={{ marginBottom: '0.5rem' }}>User Created!</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Share these credentials with <strong>{showCredentials.name}</strong></p>

            <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '0.75rem', padding: '1.25rem', textAlign: 'left' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '2px' }}>Email</div>
                  <div style={{ fontWeight: 500 }}>{showCredentials.email}</div>
                </div>
                <button onClick={() => copyToClipboard(showCredentials.email, 'email')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied === 'email' ? 'var(--success-color, #4ade80)' : 'var(--text-secondary)' }}>
                  <Copy size={16} />
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '2px' }}>Password</div>
                  <div style={{ fontWeight: 500, fontFamily: 'monospace' }}>{showCredentials.password}</div>
                </div>
                <button onClick={() => copyToClipboard(showCredentials.password, 'password')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied === 'password' ? 'var(--success-color, #4ade80)' : 'var(--text-secondary)' }}>
                  <Copy size={16} />
                </button>
              </div>
            </div>

            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '1rem 0' }}>
              ⚠️ Save these credentials now. The password won't be shown again.
            </p>
            <button className="btn btn-primary w-100" onClick={() => setShowCredentials(null)}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
