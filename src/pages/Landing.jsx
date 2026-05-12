import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Shield, User } from 'lucide-react';
import './Auth.css';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="auth-container">
      <div className="auth-card glass" style={{ textAlign: 'center', maxWidth: '420px' }}>
        <BookOpen size={48} color="var(--primary-color)" style={{ marginBottom: '1rem' }} />
        <h2>Library System</h2>
        <p className="auth-subtitle">Choose your login portal to continue</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '2rem' }}>
          <button className="btn btn-primary w-100" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.85rem' }} onClick={() => navigate('/admin/login')}>
            <Shield size={20} />
            Admin Portal
          </button>
          <button className="btn glass w-100" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.85rem' }} onClick={() => navigate('/login')}>
            <User size={20} />
            User Portal
          </button>
        </div>
      </div>
    </div>
  );
};

export default Landing;
