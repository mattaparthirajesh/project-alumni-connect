import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import React, { useState, useEffect, useRef } from 'react';
import { FaGraduationCap, FaBars, FaBell, FaTimes, FaUserCircle, FaSignOutAlt, FaEnvelope, FaThLarge, FaHome, FaSearch } from 'react-icons/fa';
import './App.css';
import Login from './pages/Login';
import Home from './pages/Home';
import Student from './pages/Student';
import Alumni from './pages/Alumni';
import Messages from './pages/Messages';
import Footer from './components/Footer';
import { ToastProvider } from './utils/ToastContext';
import { NotificationDropdown } from './components/NotificationComponents';
import { connectionAPI } from './utils/api';
import { SearchProvider, useSearch } from './utils/SearchContext';

import { AuthProvider, useAuth } from './utils/AuthContext';

const Navbar = () => {
  const { searchQuery, setSearchQuery } = useSearch();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate(); // Used for logout redirect
  const { user, isLoggedIn, logout } = useAuth(); // Use Context

  // Notification States
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (isLoggedIn) fetchNotifications();
  }, [isLoggedIn, showNotifications]);

  const fetchNotifications = async () => {
    try {
      const res = await connectionAPI.getPendingConnections();
      const formattedNotifs = res.data.map(conn => ({
        id: conn.id,
        type: 'connection',
        message: `${conn.sender?.full_name || 'Someone'} sent you a connection request.`,
        user: conn.sender,
        time: 'Just now'
      }));
      setNotifications(formattedNotifs);
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    }
  };

  const handleClickOutside = (event) => {
    if (notifRef.current && !notifRef.current.contains(event.target)) {
      setShowNotifications(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className={`modern-navbar ${isScrolled ? 'scrolled' : ''}`}>
      <div className="navbar-content">
        {/* Brand Section */}
        <Link to="/" className="brand-logo">
          <div className="logo-icon-wrapper">
            <FaGraduationCap />
          </div>
          <span className="brand-text">Alumni<span className="accent">Connect</span></span>
        </Link>

        {/* Desktop Navigation - Centered */}
        <div className="desktop-nav">
          <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
            Home
          </Link>
          {isLoggedIn && (
            <>
              <Link to={user.role === 'student' ? '/student' : '/alumni'} className={`nav-item ${location.pathname.includes('student') || location.pathname.includes('alumni') ? 'active' : ''}`}>
                Dashboard
              </Link>
              <Link to="/messages" className={`nav-item ${location.pathname === '/messages' ? 'active' : ''}`}>
                Messages
              </Link>
            </>
          )}
        </div>

        {/* Global Search Bar (Only when logged in) */}
        {isLoggedIn && (
          <div className="nav-search-container">
            <FaSearch className="nav-search-icon" />
            <input
              type="text"
              placeholder="Search by college, name..."
              className="nav-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        )}

        {/* Right Section - Actions */}
        <div className="navbar-actions">
          {isLoggedIn ? (
            <>
              <div className="action-group" ref={notifRef}>
                <button className="icon-btn" onClick={() => setShowNotifications(!showNotifications)}>
                  <FaBell />
                  {notifications.length > 0 && <span className="badge-dot"></span>}
                </button>
                {showNotifications && (
                  <div className="dropdown-wrapper">
                    <NotificationDropdown
                      isOpen={true}
                      notifications={notifications}
                      onClose={() => setShowNotifications(false)}
                    />
                  </div>
                )}
              </div>

              <div className="user-profile-pill">
                <div className="user-avatar-mini">
                  {user.profile_picture ? <img src={user.profile_picture} alt="profile" /> : user.full_name?.charAt(0)}
                </div>
                <span className="user-name-display">{user.full_name?.split(' ')[0]}</span>
                <button onClick={handleLogout} className="logout-mini-btn" title="Logout">
                  <FaSignOutAlt />
                </button>
              </div>
            </>
          ) : (
            <Link to="/login" className="login-btn-modern">
              Sign In
            </Link>
          )}

          {/* Mobile Menu Toggle */}
          <button className="mobile-toggle-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div className={`mobile-menu-overlay ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-nav-links">

          <Link to="/" onClick={() => setMobileMenuOpen(false)}><FaHome /> Home</Link>
          {isLoggedIn && (
            <>
              <Link to={user.role === 'student' ? '/student' : '/alumni'} onClick={() => setMobileMenuOpen(false)}>
                <FaThLarge /> Dashboard
              </Link>
              <Link to="/messages" onClick={() => setMobileMenuOpen(false)}>
                <FaEnvelope /> Messages
              </Link>
              <button onClick={handleLogout} className="mobile-logout">
                <FaSignOutAlt /> Logout
              </button>
            </>
          )}
          {!isLoggedIn && (
            <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="mobile-login">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <ToastProvider>
        <AuthProvider>
          <SearchProvider>
            <div className="app">
              <Navbar />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/student" element={<Student />} />
                <Route path="/alumni" element={<Alumni />} />
                <Route path="/messages" element={<Messages />} />
              </Routes>
              <Footer />
            </div>
          </SearchProvider>
        </AuthProvider>
      </ToastProvider>
    </Router>
  );
}

export default App;
