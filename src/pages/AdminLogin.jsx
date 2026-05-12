import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import './Auth.css';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { adminLogin } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await adminLogin(email, password);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card glass">
        <div style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
          <Shield size={36} color="var(--primary-color)" />
        </div>
        <h2>Admin Portal</h2>
        <p className="auth-subtitle">Sign in with your admin credentials</p>
        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="admin@library.com" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Enter admin password" />
          </div>
          <button type="submit" className="btn btn-primary w-100">Sign In as Admin</button>
        </form>
        <p className="auth-footer">
          <span style={{ cursor: 'pointer', color: 'var(--primary-color)' }} onClick={() => navigate('/')}>← Back to portal selection</span>
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
