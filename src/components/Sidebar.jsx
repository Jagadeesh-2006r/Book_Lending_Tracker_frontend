import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Book, Users, LayoutDashboard, LogOut, BookOpen, Clock, DollarSign } from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  if (!user) return null;

  const adminLinks = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Manage Books', path: '/admin/books', icon: <Book size={20} /> },
    { name: 'Manage Users', path: '/admin/users', icon: <Users size={20} /> },
    { name: 'Transactions', path: '/admin/transactions', icon: <Clock size={20} /> },
    { name: 'Fines', path: '/admin/fines', icon: <DollarSign size={20} /> },
  ];

  const userLinks = [
    { name: 'Browse Books', path: '/home', icon: <BookOpen size={20} /> },
    { name: 'My Books', path: '/my-books', icon: <Book size={20} /> },
    { name: 'Profile', path: '/profile', icon: <Users size={20} /> },
  ];

  const links = user.role === 'ADMIN' ? adminLinks : userLinks;

  return (
    <div className="sidebar glass">
      <div className="sidebar-logo">
        <BookOpen size={28} color="var(--primary-color)" />
        <h2>Library</h2>
      </div>
      <div className="sidebar-links">
        {links.map(link => (
          <Link key={link.path} to={link.path} className={`sidebar-link ${location.pathname === link.path ? 'active' : ''}`}>
            {link.icon}
            <span>{link.name}</span>
          </Link>
        ))}
      </div>
      <button className="logout-btn" onClick={logout}>
        <LogOut size={20} />
        <span>Logout</span>
      </button>
    </div>
  );
};

export default Sidebar;
