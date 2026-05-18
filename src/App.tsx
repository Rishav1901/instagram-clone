import { Suspense, useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AppRoutes } from './routes/AppRoutes';
import { useTheme } from './context/ThemeContext';
import './styles/global.css';

function App() {
  const { theme } = useTheme();

  useEffect(() => {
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
