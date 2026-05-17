import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  FaChevronRight, FaMoon, FaSun, FaLock, FaUser, FaBell,
  FaShieldAlt, FaInfoCircle, FaSignOutAlt,
} from 'react-icons/fa';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { toggleTheme } from '../features/theme/themeSlice';
import { logout } from '../features/auth/authSlice';
import { Routes as R } from '../constants/routes';

const SettingsPage: React.FC = () => {
  const dispatch   = useAppDispatch();
  const navigate   = useNavigate();
  const theme      = useAppSelector((s) => s.theme.mode);
  const isDark     = theme === 'dark';

  const [showPwForm, setShowPwForm] = useState(false);
  const [pw, setPw]                 = useState({ current: '', next: '', confirm: '' });

  const handleLogout = () => {
    dispatch(logout());
    navigate(R.login);
    toast.info('You have been logged out.');
  };

  const handlePwSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pw.current || !pw.next || !pw.confirm) { toast.error('Fill in all fields.'); return; }
    if (pw.next !== pw.confirm)                  { toast.error('New passwords do not match.'); return; }
    if (pw.next.length < 8)                      { toast.error('Password must be at least 8 characters.'); return; }
    toast.success('Password changed successfully!');
    setShowPwForm(false);
    setPw({ current: '', next: '', confirm: '' });
  };

  return (
    <div className="ig-settings-page">
      <h4 style={{ fontWeight: 600, marginBottom: 20 }}>Settings</h4>

      {/* ── Appearance ── */}
      <div className="ig-settings-card">
        <p className="ig-settings-card-head">Appearance</p>
        <div className="ig-settings-row" onClick={() => dispatch(toggleTheme())}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {isDark ? <FaMoon style={{ color: 'var(--ig-text-2)' }} /> : <FaSun style={{ color: 'var(--ig-text-2)' }} />}
            <span className="ig-settings-row-label">Dark mode</span>
          </div>
          <label className="ig-toggle" onClick={(e) => e.stopPropagation()}>
            <input
              type="checkbox"
              checked={isDark}
              onChange={() => dispatch(toggleTheme())}
              readOnly
            />
            <span className="ig-toggle-slider" />
          </label>
        </div>
      </div>

      {/* ── Account ── */}
      <div className="ig-settings-card">
        <p className="ig-settings-card-head">Account</p>

        <div className="ig-settings-row" onClick={() => navigate(R.editProfile)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <FaUser style={{ color: 'var(--ig-text-2)' }} />
            <span className="ig-settings-row-label">Edit profile</span>
          </div>
          <FaChevronRight className="ig-settings-row-icon" />
        </div>

        <div className="ig-settings-row" onClick={() => setShowPwForm((v) => !v)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <FaLock style={{ color: 'var(--ig-text-2)' }} />
            <span className="ig-settings-row-label">Change password</span>
          </div>
          <FaChevronRight className="ig-settings-row-icon" />
        </div>

        {/* Inline change-password form */}
        {showPwForm && (
          <form onSubmit={handlePwSubmit} style={{ padding: '16px 20px', borderBottom: '1px solid var(--ig-border)' }}>
            {[
              { label: 'Current password',  key: 'current'  as const },
              { label: 'New password',      key: 'next'     as const },
              { label: 'Confirm password',  key: 'confirm'  as const },
            ].map(({ label, key }) => (
              <div key={key} className="mb-2">
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  {label}
                </label>
                <input
                  type="password"
                  className="form-control"
                  value={pw[key]}
                  onChange={(e) => setPw((p) => ({ ...p, [key]: e.target.value }))}
                  style={{
                    background: 'var(--ig-surface-2)',
                    border: '1px solid var(--ig-border)',
                    color: 'var(--ig-text)',
                    borderRadius: 'var(--ig-radius)',
                    fontSize: '0.875rem',
                  }}
                />
              </div>
            ))}
            <button
              type="submit"
              style={{
                background: 'var(--ig-accent)',
                color: '#fff',
                border: 'none',
                borderRadius: 'var(--ig-radius)',
                padding: '7px 20px',
                fontWeight: 600,
                fontSize: '0.875rem',
                marginTop: 4,
                cursor: 'pointer',
              }}
            >
              Change password
            </button>
          </form>
        )}
      </div>

      {/* ── Notifications ── */}
      <div className="ig-settings-card">
        <p className="ig-settings-card-head">Notifications</p>
        <div className="ig-settings-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <FaBell style={{ color: 'var(--ig-text-2)' }} />
            <span className="ig-settings-row-label">Push notifications</span>
          </div>
          <span className="ig-settings-row-val">All</span>
        </div>
      </div>

      {/* ── Privacy & Security ── */}
      <div className="ig-settings-card">
        <p className="ig-settings-card-head">Privacy & Security</p>
        <div className="ig-settings-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <FaShieldAlt style={{ color: 'var(--ig-text-2)' }} />
            <span className="ig-settings-row-label">Private account</span>
          </div>
          <span className="ig-settings-row-val">Off</span>
        </div>
      </div>

      {/* ── About ── */}
      <div className="ig-settings-card">
        <p className="ig-settings-card-head">About</p>
        <div className="ig-settings-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <FaInfoCircle style={{ color: 'var(--ig-text-2)' }} />
            <span className="ig-settings-row-label">Version</span>
          </div>
          <span className="ig-settings-row-val">1.0.0</span>
        </div>
      </div>

      {/* ── Log out ── */}
      <div className="ig-settings-card">
        <div
          className="ig-settings-row"
          onClick={handleLogout}
          style={{ color: 'var(--ig-danger)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <FaSignOutAlt />
            <span className="ig-settings-row-label" style={{ color: 'var(--ig-danger)' }}>Log out</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
