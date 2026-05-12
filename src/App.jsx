import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

import Landing from './pages/Landing';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageBooks from './pages/admin/ManageBooks';
import ManageUsers from './pages/admin/ManageUsers';
import AdminTransactions from './pages/admin/Transactions';
import AdminFines from './pages/admin/AdminFines';

import UserHome from './pages/user/UserHome';
import MyBooks from './pages/user/MyBooks';
import Profile from './pages/user/Profile';

const PrivateRoute = ({ children, requiredRole }) => {
  const { user } = React.useContext(AuthContext);
  if (!user) return <Navigate to="/" />;
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin/dashboard' : '/home'} />;
  }
  return children;
};

const AppLayout = ({ children }) => {
  const { user } = React.useContext(AuthContext);
  if (!user) return <>{children}</>;
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar />
        {children}
      </div>
    </div>
  );
};

const App = () => (
  <Router>
    <ThemeProvider>
      <AuthProvider>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* User Routes */}
            <Route path="/home" element={<PrivateRoute><UserHome /></PrivateRoute>} />
            <Route path="/my-books" element={<PrivateRoute><MyBooks /></PrivateRoute>} />
            <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />

            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={<PrivateRoute requiredRole="ADMIN"><AdminDashboard /></PrivateRoute>} />
            <Route path="/admin/books" element={<PrivateRoute requiredRole="ADMIN"><ManageBooks /></PrivateRoute>} />
            <Route path="/admin/users" element={<PrivateRoute requiredRole="ADMIN"><ManageUsers /></PrivateRoute>} />
            <Route path="/admin/transactions" element={<PrivateRoute requiredRole="ADMIN"><AdminTransactions /></PrivateRoute>} />
            <Route path="/admin/fines" element={<PrivateRoute requiredRole="ADMIN"><AdminFines /></PrivateRoute>} />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </AppLayout>
      </AuthProvider>
    </ThemeProvider>
  </Router>
);

export default App;
