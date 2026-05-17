import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/useAppSelector';
import { Routes as R } from '../constants/routes';

const FOOTER_LINKS = [
  'Meta','About','Blog','Jobs','Help','API','Privacy','Terms',
  'Locations','Popular','Instagram Lite','Meta AI','Threads',
  'Contact Uploading & Non-Users','Meta Verified',
];

const IgIcon = ({ size = 50 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 50 50" fill="none">
    <defs>
      <radialGradient id="rg2" cx="30%" cy="110%" r="130%">
        <stop offset="0%"   stopColor="#fdf497"/>
        <stop offset="10%"  stopColor="#fdf497"/>
        <stop offset="50%"  stopColor="#fd5949"/>
        <stop offset="68%"  stopColor="#d6249f"/>
        <stop offset="100%" stopColor="#285AEB"/>
      </radialGradient>
    </defs>
    <rect width="50" height="50" rx="13" fill="url(#rg2)"/>
    <rect x="5" y="5" width="40" height="40" rx="10" stroke="white" strokeWidth="2.5" fill="none"/>
    <circle cx="25" cy="25" r="10" stroke="white" strokeWidth="2.5" fill="none"/>
    <circle cx="37" cy="13" r="3" fill="white"/>
  </svg>
);

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAppSelector((s) => s.auth);

  // If already logged in, go to feed
  React.useEffect(() => {
    if (isAuthenticated) navigate(R.feed, { replace: true });
  }, [isAuthenticated, navigate]);

  return (
    <div className="ign-page">

      {/* ══ BODY: hero | divider | cta panel ══ */}
      <div className="ign-body">

        {/* LEFT HERO */}
        <div className="ign-hero">
          <div className="ign-hero-inner">
            <IgIcon size={52} />
            <h1 className="ign-tagline">
              See everyday moments<br />from your{' '}
              <span className="ign-gradient-text">close friends.</span>
            </h1>
            <div className="ign-collage">
              <div className="ign-card ign-card-1">
                <img src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80" alt="" />
              </div>
              <div className="ign-card ign-card-2">
                <img src="https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=400&q=80" alt="" />
              </div>
              <div className="ign-card ign-card-3">
                <img src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=400&q=80" alt="" />
              </div>
              <div className="ign-card ign-card-4">
                <img src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80" alt="" />
              </div>
            </div>
          </div>
        </div>

        {/* DIVIDER */}
        <div className="ign-vdivider" />

        {/* RIGHT CTA PANEL */}
        <div className="ign-panel">
          <div className="ign-panel-inner">

            {/* Mobile icon */}
            <div className="ign-mobile-icon"><IgIcon size={44} /></div>

            <h2 className="ign-panel-title" style={{ marginBottom: 6 }}>Instagram</h2>
            <p className="ign-panel-sub" style={{ marginBottom: 28 }}>
              See everyday moments from your close friends.
            </p>

            <Link to={R.login} className="ign-btn-primary" style={{ textDecoration: 'none', textAlign: 'center', display: 'block' }}>
              Log in
            </Link>

            <div className="ign-or">
              <span className="ign-or-line" />
              <span className="ign-or-text">OR</span>
              <span className="ign-or-line" />
            </div>

            <button className="ign-btn-fb" type="button" onClick={() => navigate(R.login)}>
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path fill="#1877f2" d="M24 12.073C24 5.404 18.628 0 12 0S0 5.404 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.532-4.697 1.313 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.883v2.27h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
              </svg>
              Log in with Facebook
            </button>

            <Link to={R.register} className="ign-btn-create">
              Create new account
            </Link>

            <p className="ign-meta-text">from <strong>Meta</strong></p>
          </div>
        </div>
      </div>

      {/* ══ FOOTER ══ */}
      <footer className="ign-footer">
        <div className="ign-footer-links">
          {FOOTER_LINKS.map((l) => <a key={l} href="#x">{l}</a>)}
        </div>
        <p className="ign-footer-copy">English · © {new Date().getFullYear()} Instagram from Meta</p>
      </footer>
    </div>
  );
};

export default LandingPage;
