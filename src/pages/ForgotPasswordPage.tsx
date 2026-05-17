import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaLock, FaEye, FaEyeSlash, FaCheckCircle, FaEnvelope } from 'react-icons/fa';
import { Routes as R } from '../constants/routes';

const OTP_LEN  = 6;
const DEMO_OTP = '123456';
const PWD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,16}$/;

type Step = 'email' | 'otp' | 'password' | 'done';

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const STEPS: Step[] = ['email', 'otp', 'password'];

const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();

  const [step,     setStep]     = useState<Step>('email');
  const [email,    setEmail]    = useState('');
  const [otp,      setOtp]      = useState<string[]>(Array(OTP_LEN).fill(''));
  const [password, setPassword] = useState('');
  const [confirm,  setConfirm]  = useState('');
  const [showPwd,  setShowPwd]  = useState(false);
  const [showCfm,  setShowCfm]  = useState(false);
  const [loading,  setLoading]  = useState(false);

  const otpRefs = useRef<Array<HTMLInputElement | null>>(Array(OTP_LEN).fill(null));

  const stepIndex = STEPS.indexOf(step);

  /* ── Step 1 ── */
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { toast.error('Please enter your email.'); return; }
    setLoading(true);
    await delay(700);
    setLoading(false);
    toast.success('OTP sent! Check your email.');
    setStep('otp');
  };

  /* ── OTP helpers ── */
  const handleOtpChange = (idx: number, val: string) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next  = [...otp];
    next[idx]   = digit;
    setOtp(next);
    if (digit && idx < OTP_LEN - 1) otpRefs.current[idx + 1]?.focus();
  };
  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) otpRefs.current[idx - 1]?.focus();
    if (e.key === 'ArrowLeft'  && idx > 0)             otpRefs.current[idx - 1]?.focus();
    if (e.key === 'ArrowRight' && idx < OTP_LEN - 1)  otpRefs.current[idx + 1]?.focus();
  };
  const handleOtpPaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LEN);
    if (!pasted) return;
    e.preventDefault();
    const next = [...otp];
    pasted.split('').forEach((d, i) => { next[i] = d; });
    setOtp(next);
    otpRefs.current[Math.min(pasted.length, OTP_LEN - 1)]?.focus();
  };

  /* ── Step 2 ── */
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < OTP_LEN) { toast.error('Enter all 6 digits.'); return; }
    setLoading(true);
    await delay(700);
    setLoading(false);
    if (code !== DEMO_OTP) { toast.error('Incorrect OTP. Please try again.'); return; }
    toast.success('OTP verified!');
    setStep('password');
  };

  /* ── Step 3 ── */
  const pwdErr     = password && !PWD_RULE.test(password)
    ? '8–16 chars · uppercase · lowercase · number · special char'
    : '';
  const confirmErr = confirm && confirm !== password ? 'Passwords do not match' : '';
  const canReset   = !!password && !pwdErr && confirm === password && !loading;

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canReset) return;
    setLoading(true);
    await delay(700);
    setLoading(false);
    setStep('done');
    toast.success('Password updated! Please log in.');
    setTimeout(() => navigate(R.login), 2500);
  };

  /* ── Done screen ── */
  if (step === 'done') {
    return (
      <div className="ig-center-auth">
        <div className="fp-card" style={{ textAlign: 'center' }}>
          <div className="fp-success-icon"><FaCheckCircle /></div>
          <h2 className="fp-title" style={{ marginTop: 12 }}>All done!</h2>
          <p className="fp-sub">Your password has been updated successfully.</p>
          <Link to={R.login} className="fp-btn" style={{ textDecoration: 'none', display: 'block', textAlign: 'center' }}>
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="ig-center-auth">
      <div className="fp-card">

        {/* Step dots */}
        <div className="fp-steps">
          {STEPS.map((s, i) => (
            <div key={s} className={`fp-dot${i === stepIndex ? ' active' : i < stepIndex ? ' done' : ''}`} />
          ))}
        </div>

        {/* STEP 1 — Email */}
        {step === 'email' && (
          <>
            <div className="fp-icon-ring"><FaLock /></div>
            <h2 className="fp-title">Trouble logging in?</h2>
            <p className="fp-sub">Enter your email and we'll send you a verification code.</p>
            <form onSubmit={handleSendOtp} className="fp-form">
              <input
                className="fp-input"
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
                autoComplete="email"
                disabled={loading}
              />
              <button type="submit" className="fp-btn" disabled={loading || !email.trim()}>
                {loading ? <span className="fp-spinner" /> : 'Send OTP'}
              </button>
            </form>
          </>
        )}

        {/* STEP 2 — OTP */}
        {step === 'otp' && (
          <>
            <div className="fp-icon-ring" style={{ borderColor: 'var(--ig-accent)', color: 'var(--ig-accent)' }}>
              <FaEnvelope />
            </div>
            <h2 className="fp-title">Enter verification code</h2>
            <p className="fp-sub">We sent a 6-digit code to <strong>{email}</strong>.</p>
            <form onSubmit={handleVerifyOtp} className="fp-form">
              <div className="fp-otp-row" onPaste={handleOtpPaste}>
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => { otpRefs.current[i] = el; }}
                    className={`fp-otp-box${digit ? ' filled' : ''}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    autoFocus={i === 0}
                  />
                ))}
              </div>
              <button
                type="submit"
                className="fp-btn"
                style={{ marginTop: 8 }}
                disabled={loading || otp.join('').length < OTP_LEN}
              >
                {loading ? <span className="fp-spinner" /> : 'Verify code'}
              </button>
            </form>
            <button
              type="button"
              className="fp-resend-btn"
              onClick={() => { setOtp(Array(OTP_LEN).fill('')); setStep('email'); }}
            >
              Resend code
            </button>
          </>
        )}

        {/* STEP 3 — New password */}
        {step === 'password' && (
          <>
            <div className="fp-icon-ring" style={{ borderColor: 'var(--ig-accent)', color: 'var(--ig-accent)' }}>
              <FaLock />
            </div>
            <h2 className="fp-title">Create new password</h2>
            <p className="fp-sub">Must be 8–16 characters with uppercase, lowercase, number &amp; special character.</p>
            <form onSubmit={handleReset} className="fp-form">
              <div className="fp-pwd-field">
                <input
                  className={`fp-input${pwdErr ? ' err' : ''}`}
                  type={showPwd ? 'text' : 'password'}
                  placeholder="New password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoFocus
                  autoComplete="new-password"
                />
                <button type="button" className="fp-eye" onClick={() => setShowPwd(v => !v)} tabIndex={-1}>
                  {showPwd ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {pwdErr && <p className="fp-field-err">{pwdErr}</p>}

              <div className="fp-pwd-field">
                <input
                  className={`fp-input${confirmErr ? ' err' : ''}`}
                  type={showCfm ? 'text' : 'password'}
                  placeholder="Confirm new password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password"
                />
                <button type="button" className="fp-eye" onClick={() => setShowCfm(v => !v)} tabIndex={-1}>
                  {showCfm ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {confirmErr && <p className="fp-field-err">{confirmErr}</p>}

              <button type="submit" className="fp-btn" disabled={!canReset}>
                {loading ? <span className="fp-spinner" /> : 'Reset password'}
              </button>
            </form>
          </>
        )}

        {/* Back to login — inside the card */}
        <div className="fp-card-footer">
          <Link to={R.login} className="fp-back-link">← Back to login</Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
