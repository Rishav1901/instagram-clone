import React from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  FaHome, FaSearch, FaCompass, FaHeart, FaMoon, FaSun,
  FaUserCircle, FaPlusSquare,
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { APP_NAME } from '../../constants/app';
import { Routes as R } from '../../constants/routes';

export const Navbar: React.FC = () => {
  const navigate   = useNavigate();
  const location   = useLocation();
  const { isAuthenticated, user, logout, openCreatePost } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const onSearchPage = location.pathname === R.search;

  const handleLogout = () => {
    logout();
    navigate(R.login);
  };

  return (
    <>
      {/* ── TOP NAVBAR ── */}
      <header className="ig-navbar">
        <div className="ig-navbar-inner">

          {/* Logo */}
          <Link className="ig-logo" to={isAuthenticated ? R.feed : R.landing}>
            {APP_NAME}
          </Link>

          {/* Search bar — desktop only, hidden on search page */}
          {isAuthenticated && !onSearchPage && (
            <button
              type="button"
              className="ig-search-wrap d-none d-lg-flex"
              onClick={() => navigate(R.search)}
              style={{ cursor: 'text', border: 'none', textAlign: 'left' }}
              aria-label="Search"
            >
              <span className="ig-search-icon"><FaSearch /></span>
              <span className="ig-search-input" style={{ color: 'var(--ig-text-2)', fontSize: '0.875rem', userSelect: 'none' }}>
                Search
              </span>
            </button>
          )}

          {/* Right icons */}
          <div className="ig-nav-icons">
            {isAuthenticated ? (
              <>
                <NavLink
                  className={({ isActive }) => `ig-icon-btn${isActive ? ' active' : ''}`}
                  to={R.feed} title="Home"
                >
                  <FaHome />
                </NavLink>

                <NavLink
                  className={({ isActive }) => `ig-icon-btn d-lg-none${isActive ? ' active' : ''}`}
                  to={R.search} title="Search"
                >
                  <FaSearch />
                </NavLink>

                <NavLink
                  className={({ isActive }) => `ig-icon-btn d-none d-lg-flex${isActive ? ' active' : ''}`}
                  to={R.trending} title="Explore"
                >
                  <FaCompass />
                </NavLink>

                <button
                  className="ig-icon-btn d-none d-lg-flex"
                  title="New post"
                  type="button"
                  onClick={openCreatePost}
                >
                  <FaPlusSquare />
                </button>

                <NavLink
                  className={({ isActive }) => `ig-icon-btn d-none d-lg-flex${isActive ? ' active' : ''}`}
                  to={R.notifications} title="Notifications"
                >
                  <FaHeart />
                </NavLink>

                <button
                  className="ig-icon-btn"
                  onClick={toggleTheme}
                  title={isDark ? 'Switch to light' : 'Switch to dark'}
                  type="button"
                >
                  {isDark ? <FaSun /> : <FaMoon />}
                </button>

                {/* Profile dropdown */}
                <div className="dropdown">
                  <button
                    className="ig-avatar-btn"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                    type="button"
                    title="Profile"
                  >
                    {user?.avatar
                      ? <img src={user.avatar} alt={user.name} />
                      : <FaUserCircle />
                    }
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <NavLink className="dropdown-item" to={R.profile}>
                        <FaUserCircle className="me-2" /> Profile
                      </NavLink>
                    </li>
                    <li>
                      <NavLink className="dropdown-item" to={R.settings}>Settings</NavLink>
                    </li>
                    <li><hr className="dropdown-divider" /></li>
                    <li>
                      <button className="dropdown-item" type="button" onClick={handleLogout}>
                        Log out
                      </button>
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <div className="d-flex gap-2 align-items-center">
                <Link className="ig-nav-login" to={R.login}>Log in</Link>
                <Link className="ig-nav-signup" to={R.register}>Sign up</Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── FIXED BOTTOM NAVIGATION (mobile only) ── */}
      {isAuthenticated && (
        <nav className="bottom-nav" aria-label="Mobile navigation">
          <NavLink
            className={({ isActive }) => `bottom-nav-item${isActive ? ' active' : ''}`}
            to={R.feed} title="Home"
          >
            <FaHome />
          </NavLink>
          <NavLink
            className={({ isActive }) => `bottom-nav-item${isActive ? ' active' : ''}`}
            to={R.search} title="Search"
          >
            <FaSearch />
          </NavLink>
          <NavLink
            className={({ isActive }) => `bottom-nav-item${isActive ? ' active' : ''}`}
            to={R.trending} title="Explore"
          >
            <FaCompass />
          </NavLink>
          <NavLink
            className={({ isActive }) => `bottom-nav-item${isActive ? ' active' : ''}`}
            to={R.notifications} title="Activity"
          >
            <FaHeart />
          </NavLink>
          <NavLink
            className={({ isActive }) => `bottom-nav-item${isActive ? ' active' : ''}`}
            to={R.profile} title="Profile"
          >
            {user?.avatar
              ? <img src={user.avatar} alt="" style={{ width: 26, height: 26, borderRadius: '50%', objectFit: 'cover' }} />
              : <FaUserCircle />
            }
          </NavLink>
        </nav>
      )}
    </>
  );
};
