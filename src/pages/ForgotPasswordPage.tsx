import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaLock, FaEnvelope } from 'react-icons/fa';
import { forgotPasswordRequest } from '../api/authApi';
import { Routes as R } from '../constants/routes';

const ForgotPasswordPage: React.FC = () => {
  const [email,   setEmail]   = useState('');
  const [loading, setLoading] = useState(false);
  const [sent,    setSent]    = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { toast.error('Please enter your email.'); return; }
    setLoading(true);
    try {
      await forgotPasswordRequest(email.trim());
      setSent(true);
    } catch (err: any) {
      toast.error(err?.message ?? 'Email not found. Please check and try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Sent state ── */
  if (sent) {
    return (
      <div className="ig-center-auth">
        <div className="ig-auth-card" style={{ textAlign: 'center' }}>
          <div
            style={{
              width: 64, height: 64,
              border: '2px solid var(--ig-accent)',
              borderRadius: '50%',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.6rem', color: 'var(--ig-accent)',
              marginBottom: 16,
            }}
          >
            <FaEnvelope />
          </div>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 8 }}>Check your email</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--ig-text-2)', marginBottom: 20, lineHeight: 1.5 }}>
            We sent a password reset link to <strong style={{ color: 'var(--ig-text)' }}>{email}</strong>.
            Click the link in that email to choose a new password.
          </p>
          <p style={{ fontSize: '0.78rem', color: 'var(--ig-text-2)', marginBottom: 20 }}>
            The link expires in <strong>15 minutes</strong>. Didn't receive it? Check your spam folder
            or{' '}
            <button
              type="button"
              onClick={() => setSent(false)}
              style={{ background: 'none', border: 'none', color: 'var(--ig-accent)', fontWeight: 600, cursor: 'pointer', padding: 0, fontSize: 'inherit' }}
            >
              try again
            </button>.
          </p>
          <Link to={R.login} className="ig-auth-btn" style={{ textDecoration: 'none', display: 'block', textAlign: 'center' }}>
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  /* ── Email form ── */
  return (
    <div className="ig-center-auth">
      <div className="ig-auth-card">
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div
            style={{
              width: 64, height: 64,
              border: '2px solid var(--ig-text)',
              borderRadius: '50%',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.6rem',
              marginBottom: 12,
            }}
          >
            <FaLock />
          </div>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 4 }}>Trouble logging in?</h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--ig-text-2)', margin: 0 }}>
            Enter your email and we'll send you a link to reset your password.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <input
            className="ig-auth-input"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoFocus
            autoComplete="email"
            disabled={loading}
            style={{ marginBottom: 12 }}
          />
          <button
            type="submit"
            className="ig-auth-btn"
            disabled={loading || !email.trim()}
          >
            {loading ? 'Sending…' : 'Send reset link'}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '16px 0' }}>
          <div style={{ flex: 1, height: 1, background: 'var(--ig-border)' }} />
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ig-text-2)' }}>OR</span>
          <div style={{ flex: 1, height: 1, background: 'var(--ig-border)' }} />
        </div>

        <Link to={R.register} style={{ display: 'block', textAlign: 'center', fontWeight: 600, fontSize: '0.875rem', color: 'var(--ig-text)', textDecoration: 'none' }}>
          Create new account
        </Link>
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

export default ForgotPasswordPage;
