import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">🏦</span>
        <span className="brand-name">ATM Banking</span>
      </div>

      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
        ☰
      </button>

      <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
        {isAdmin ? (
          <>
            <Link to="/admin" className={`nav-link ${isActive('/admin') ? 'active' : ''}`}>
              📊 Panel
            </Link>
            <Link to="/admin/customers" className={`nav-link ${isActive('/admin/customers') ? 'active' : ''}`}>
              👥 Müşteriler
            </Link>
            <Link to="/admin/today-logins" className={`nav-link ${isActive('/admin/today-logins') ? 'active' : ''}`}>
              📅 Bugünkü Girişler
            </Link>
          </>
        ) : (
          <>
            <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>
              🏠 Ana Sayfa
            </Link>
            <Link to="/deposit" className={`nav-link ${isActive('/deposit') ? 'active' : ''}`}>
              💳 Para Yatır
            </Link>
            <Link to="/withdraw" className={`nav-link ${isActive('/withdraw') ? 'active' : ''}`}>
              💰 Para Çek
            </Link>
            <Link to="/transfer" className={`nav-link ${isActive('/transfer') ? 'active' : ''}`}>
              ↗️ Havale
            </Link>
            <Link to="/transactions" className={`nav-link ${isActive('/transactions') ? 'active' : ''}`}>
              📋 Geçmiş
            </Link>
          </>
        )}
      </div>

      <div className="navbar-user">
        <span className="user-info">
          <span className={`role-badge ${isAdmin ? 'admin' : 'customer'}`}>
            {isAdmin ? '👑 Admin' : '👤 Müşteri'}
          </span>
          <span className="username">{user?.fullName || user?.username}</span>
        </span>
        <button className="btn-atm btn-outline logout-btn" onClick={handleLogout}>
          Çıkış
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
