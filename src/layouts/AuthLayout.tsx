import React from 'react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => (
  <div className="auth-page min-vh-100 d-flex align-items-center justify-content-center p-0">
    {children}
  </div>
);
