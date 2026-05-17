import { Suspense, useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AppRoutes } from './routes/AppRoutes';
import { useAppSelector } from './hooks/useAppSelector';
import './styles/global.css';

function App() {
  const theme = useAppSelector((state) => state.theme.mode);

  useEffect(() => {
    // Apply theme class to body and Bootstrap 5.3 data-bs-theme to root
    document.body.className = theme;
    document.documentElement.setAttribute('data-bs-theme', theme);
  }, [theme]);

  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <div
            style={{
              minHeight: '100vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading…</span>
            </div>
          </div>
        }
      >
        <AppRoutes />
        <ToastContainer position="top-right" theme="colored" pauseOnHover closeOnClick autoClose={3000} />
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
