import React, { useEffect } from 'react';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { loadProfile } from '../features/auth/authSlice';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const dispatch = useAppDispatch();
  const theme  = useAppSelector((state) => state.theme.mode);
  const { user, token } = useAppSelector((state) => state.auth);

  // Only fetch profile when we have a token but no user data (e.g. after page refresh)
  useEffect(() => {
    if (token && !user) {
      dispatch(loadProfile());
    }
  }, [dispatch, token, user]);

  return (
    <div className={`app-shell ${theme}`}>
      <Navbar />
      <main className="container py-4">{children}</main>
      <Footer />
    </div>
  );
};
