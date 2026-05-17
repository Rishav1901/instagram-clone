import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaLock, FaEye, FaEyeSlash, FaCheckCircle } from 'react-icons/fa';
import { Routes as R } from '../constants/routes';
import { resetPasswordRequest } from '../api/authApi';

const PWD_RULES = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,16}$/;

const ResetPasswordPage: React.FC = () => {
  const navigate                    = useNavigate();
  const [params]                    = useSearchParams();
  const token                       = params.get('token') ?? '';

  const [password,    setPassword]    = useState('');
  const [confirm,     setConfirm]     = useState('');
  const [showPwd,     setShowPwd]     = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [done,        setDone]        = useState(false);

  const pwdErr    = password && !PWD_RULES.test(password)
    ? '8–16 chars with uppercase, lowercase, number & special character'
    : '';
  const confirmErr = confirm && confirm !== password ? 'Passwords do not match' : '';
  const canSubmit  = !!token && !!password && !pwdErr && confirm === password && !loading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    try {
      await resetPasswordRequest({ token, newPassword: password });
      setDone(true);
      toast.success('Password updated! Please log in.');
      setTimeout(() => navigate(R.login), 2000);
    } catch (err: any) {
      toast.error(err?.message ?? 'Reset failed. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="ig-center-auth">
        <div className="ig-auth-card" style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--ig-danger)', marginBottom: 16 }}>
            Invalid or missing reset link.
          </p>
          <Link to={R.forgotPassword} className="ig-auth-btn" style={{ textDecoration: 'none', display: 'block' }}>
            Request a new link
          </Link>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="ig-center-auth">
        <div className="ig-auth-card" style={{ textAlign: 'center' }}>
          <FaCheckCircle style={{ fontSize: '2.8rem', color: 'var(--ig-accent)', marginBottom: 16 }} />
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 8 }}>Password updated!</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--ig-text-2)', marginBottom: 20 }}>
            Redirecting you to login…
          </p>
          <Link to={R.login} className="ig-auth-btn" style={{ textDecoration: 'none', display: 'block' }}>
            Log in now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="ig-center-auth">
      <div className="ig-auth-card">
        {/* Icon */}
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <div
            style={{
              width: 64, height: 64,
              border: '2px solid var(--ig-text)',
              borderRadius: '50%',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.6rem',
            }}
          >
            <FaLock />
          </div>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: '12px 0 4px' }}>Create new password</h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--ig-text-2)', margin: 0 }}>
            Your new password must be 8–16 characters and include uppercase, lowercase, a number, and a special character.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* New password */}
          <div className="ig-field-wrap" style={{ position: 'relative' }}>
            <input
              className={`ig-auth-input${pwdErr ? ' err' : ''}`}
              type={showPwd ? 'text' : 'password'}
              placeholder="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
              autoComplete="new-password"
              style={{ paddingRight: 40 }}
            />
            <button
              type="button"
              onClick={() => setShowPwd(v => !v)}
              style={{
                position: 'absolute', right: 10, top: '50%',
                transform: 'translateY(-50%)',
                background: 'none', border: 'none',
                color: 'var(--ig-text-2)', cursor: 'pointer', fontSize: '0.9rem',
              }}
              tabIndex={-1}
            >
              {showPwd ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          {pwdErr && <p style={{ fontSize: '0.7rem', color: 'var(--ig-danger)', margin: '-2px 0 8px' }}>{pwdErr}</p>}

          {/* Confirm password */}
          <div className="ig-field-wrap" style={{ position: 'relative', marginTop: 4 }}>
            <input
              className={`ig-auth-input${confirmErr ? ' err' : ''}`}
              type={showConfirm ? 'text' : 'password'}
              placeholder="Confirm new password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              style={{ paddingRight: 40 }}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(v => !v)}
              style={{
                position: 'absolute', right: 10, top: '50%',
                transform: 'translateY(-50%)',
                background: 'none', border: 'none',
                color: 'var(--ig-text-2)', cursor: 'pointer', fontSize: '0.9rem',
              }}
              tabIndex={-1}
            >
              {showConfirm ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          {confirmErr && <p style={{ fontSize: '0.7rem', color: 'var(--ig-danger)', margin: '-2px 0 8px' }}>{confirmErr}</p>}

          <button
            type="submit"
            className="ig-auth-btn"
            style={{ marginTop: 12 }}
            disabled={!canSubmit}
          >
            {loading ? 'Updating…' : 'Reset password'}
          </button>
        </form>
      </div>

      <div className="ig-auth-card ig-signup-card">
        <Link to={R.login} style={{ fontWeight: 600, color: 'var(--ig-text-2)', fontSize: '0.875rem' }}>
          Back to login
        </Link>
      </div>

      <p style={{ fontSize: '0.72rem', color: 'var(--ig-text-2)', textAlign: 'center', marginTop: 8 }}>
        Instagram from Meta
      </p>
    </div>
  );
};

export default ResetPasswordPage;
