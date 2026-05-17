import React from 'react';
import { Link } from 'react-router-dom';
import { Routes as R } from '../constants/routes';
import { APP_NAME } from '../constants/app';

const NotFoundPage: React.FC = () => (
  <div className="ig-404">
    <div className="ig-404-logo">
      <span className="ig-logo">{APP_NAME}</span>
    </div>
    <p className="ig-404-code">404</p>
    <h1 className="ig-404-title">Sorry, this page isn't available.</h1>
    <p className="ig-404-desc">
      The link you followed may be broken, or the page may have been removed.
    </p>
    <Link to={R.feed} className="ig-btn-primary">Go back to Instagram</Link>
  </div>
);

export default NotFoundPage;
