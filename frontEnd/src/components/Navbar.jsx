// components/Navbar.js
import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Failed to log out:', error);
    }
  };

  // Don't show navbar on home page - it has its own navigation
  if (location.pathname === '/') {
    return null;
  }

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to={currentUser ? '/dashboard' : '/'}>
          🍕 Pizza Express
        </Link>
      </div>
      
      <div className="nav-links">
        {currentUser ? (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/pizza-builder">Build Pizza</Link>
            <Link to="/order-status">My Orders</Link>
            {currentUser.isAdmin && (
              <Link to="/admin">Admin</Link>
            )}
            <button onClick={handleLogout} className="btn btn-outline">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/">Home</Link>
            <Link to="/login">Login</Link>
            <Link to="/register">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;