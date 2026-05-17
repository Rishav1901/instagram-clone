import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { toast } from 'react-toastify';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { loginSchema } from '../validations/authValidation';
import { loginUser, clearAuthError } from '../features/auth/authSlice';
import { Routes as R } from '../constants/routes';

const MAX_ATTEMPTS = 3;
const WINDOW_MS    = 30_000;
const LOCKOUT_MS   = 60_000;

/* Three featured photos for the brand panel fan */
const FAN_IMAGES = [
  'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=320&q=85',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=320&q=85',
  'https://images.unsplash.com/photo-1487546331507-fcf8a5d27ab3?auto=format&fit=crop&w=320&q=85',
];

const LoginPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const auth     = useAppSelector((s) => s.auth);

  const [attempts,    setAttempts]    = useState(0);
  const [windowStart, setWindowStart] = useState<number | null>(null);
  const [lockUntil,   setLockUntil]   = useState<number | null>(null);
  const [countdown,   setCountdown]   = useState(0);
  const [showPwd,     setShowPwd]     = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!lockUntil) return;
    timerRef.current = setInterval(() => {
      const rem = Math.ceil((lockUntil - Date.now()) / 1000);
      if (rem <= 0) {
        clearInterval(timerRef.current!);
        setLockUntil(null); setAttempts(0); setWindowStart(null); setCountdown(0);
      } else setCountdown(rem);
    }, 1000);
    return () => clearInterval(timerRef.current!);
  }, [lockUntil]);

  const recordFailure = () => {
    const now = Date.now();
    const inWindow = windowStart !== null && now - windowStart < WINDOW_MS;
    if (inWindow) {
      const next = attempts + 1;
      setAttempts(next);
      if (next >= MAX_ATTEMPTS) {
        setLockUntil(now + LOCKOUT_MS);
        setCountdown(LOCKOUT_MS / 1000);
        toast.error('Too many attempts. Wait 1 minute.', { autoClose: false });
      }
    } else { setWindowStart(now); setAttempts(1); }
  };

  const isLocked = Boolean(lockUntil && lockUntil > Date.now());

  useEffect(() => {
    if (auth.error) { toast.error(auth.error); dispatch(clearAuthError()); }
    if (auth.isAuthenticated) navigate(R.feed);
  }, [auth.error, auth.isAuthenticated, dispatch, navigate]);

  return (
    <div className="lp-root">

      {/* ══ LEFT — brand panel ══ */}
      <div className="lp-brand">
        {/* gradient noise overlay */}
        <div className="lp-brand-overlay" />

        <div className="lp-brand-content">
          <div className="lp-brand-text">
            <span className="lp-brand-logo">Instagram</span>
            <p className="lp-brand-tagline">Capture and share<br />the world's moments.</p>
          </div>

          {/* 3-card fan layout */}
          <div className="lp-fan">
            <div className="lp-fan-card lp-fan-left">
              <img src={FAN_IMAGES[0]} alt="" />
            </div>
            <div className="lp-fan-card lp-fan-center">
              <img src={FAN_IMAGES[1]} alt="" />
            </div>
            <div className="lp-fan-card lp-fan-right">
              <img src={FAN_IMAGES[2]} alt="" />
            </div>
          </div>
        </div>
      </div>

      {/* ══ RIGHT — form panel ══ */}
      <div className="lp-form-panel">
        <div className="lp-card">

          {/* Logo */}
          <div className="lp-card-top">
            <span className="lp-logo">Instagram</span>
            <p className="lp-welcome">Welcome back</p>
          </div>

          {isLocked ? (
            <div className="lp-locked">
              <div className="ig-lockout-ring" style={{ margin: '0 auto 12px' }}>{countdown}</div>
              <p className="lp-locked-title">Too many failed attempts</p>
              <p className="lp-locked-sub">
                Try again in {countdown}s or{' '}
                <Link to={R.forgotPassword} className="lp-link">reset your password</Link>.
              </p>
            </div>
          ) : (
            <Formik
              initialValues={{ username: '', password: '' }}
              validationSchema={loginSchema}
              onSubmit={async (values, { setSubmitting }) => {
                try {
                  await dispatch(loginUser(values)).unwrap();
                } catch (err: any) {
                  recordFailure();
                  toast.error(err || 'Incorrect username or password.');
                } finally { setSubmitting(false); }
              }}
            >
              {({ errors, touched, isSubmitting, values }) => (
                <Form className="lp-form">

                  <Field name="username">
                    {({ field }: any) => (
                      <div className="lp-field">
                        <label className="lp-label">Username or email</label>
                        <input
                          {...field}
                          className={`lp-input${touched.username && errors.username ? ' err' : ''}`}
                          placeholder="e.g. alex_rivera"
                          autoComplete="username"
                          autoFocus
                        />
                        <ErrorMessage name="username" component="p" className="lp-err" />
                      </div>
                    )}
                  </Field>

                  <Field name="password">
                    {({ field }: any) => (
                      <div className="lp-field">
                        <div className="lp-label-row">
                          <label className="lp-label">Password</label>
                          <Link to={R.forgotPassword} className="lp-link" tabIndex={-1}>Forgot?</Link>
                        </div>
                        <div className="lp-pwd-wrap">
                          <input
                            {...field}
                            type={showPwd ? 'text' : 'password'}
                            className={`lp-input${touched.password && errors.password ? ' err' : ''}`}
                            placeholder="••••••••"
                            autoComplete="current-password"
                          />
                          <button type="button" className="lp-eye" onClick={() => setShowPwd(v => !v)} tabIndex={-1}>
                            {showPwd ? 'Hide' : 'Show'}
                          </button>
                        </div>
                        <ErrorMessage name="password" component="p" className="lp-err" />
                      </div>
                    )}
                  </Field>

                  {attempts > 0 && attempts < MAX_ATTEMPTS && (
                    <p className="lp-warn">{MAX_ATTEMPTS - attempts} attempt{MAX_ATTEMPTS - attempts !== 1 ? 's' : ''} remaining</p>
                  )}

                  <button
                    type="submit"
                    className="lp-btn"
                    disabled={isSubmitting || auth.loading || !values.username || !values.password}
                  >
                    {auth.loading || isSubmitting
                      ? <span className="lp-btn-spinner" />
                      : 'Log in'}
                  </button>
                </Form>
              )}
            </Formik>
          )}

          <div className="lp-or"><span>or</span></div>

          <button className="lp-fb-btn" type="button">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#1877f2" d="M24 12.073C24 5.404 18.628 0 12 0S0 5.404 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.532-4.697 1.313 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.883v2.27h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
            </svg>
            Continue with Facebook
          </button>

          <p className="lp-signup">
            Don't have an account?{' '}
            <Link to={R.register} className="lp-link lp-link-bold">Sign up</Link>
          </p>

        </div>
      </div>

    </div>
  );
};

export default LoginPage;
