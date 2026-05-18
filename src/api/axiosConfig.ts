import axios, { AxiosError } from 'axios';
import { API_BASE_URL, STORAGE_TOKEN_KEY, STORAGE_USER_ID_KEY } from '../constants/app';
import { ApiError } from '../types/api';

// Create the Axios instance pointing at the Spring Cloud Gateway
const api = axios.create({
  baseURL:         API_BASE_URL,
  timeout:         10_000,          // 10 s — aligns with circuit-breaker timeout from Spring
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach JWT Bearer token + X-User-Id ──
api.interceptors.request.use((config) => {
  const token  = localStorage.getItem(STORAGE_TOKEN_KEY);
  const userId = localStorage.getItem(STORAGE_USER_ID_KEY);
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (userId && config.headers) {
    config.headers['X-User-Id'] = userId;
  }
  return config;
});

// ── Response interceptor: normalise errors ──
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const responseData = error.response?.data as Record<string, any> | undefined;

    // Spring Boot returns errors as { message: "...", status: 4xx }
    const message: string =
      responseData?.message ??
      responseData?.error   ??
      error.message         ??
      'Network error';

    const status = error.response?.status;

    // 401 Unauthorized → clear token and redirect to login
    if (status === 401) {
      localStorage.removeItem(STORAGE_TOKEN_KEY);
      // Redirect without React Router so it works outside components
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }

    // 503 / timeout → likely circuit breaker open on the gateway side
    if (status === 503 || error.code === 'ECONNABORTED') {
      const apiError: ApiError = {
        message: 'Service temporarily unavailable. Please try again in a moment.',
        status,
      };
      return Promise.reject(apiError);
    }

    const apiError: ApiError = { message, status };
    return Promise.reject(apiError);
  }
);

// ── Demo mode: intercept all calls with realistic fake data ──
// Set REACT_APP_USE_MOCK=true in .env.local to enable (no backend needed).
if (process.env.REACT_APP_USE_MOCK === 'true') {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { setupMocks } = require('../mocks') as { setupMocks: (a: typeof api) => void };
  setupMocks(api);
}

export default api;
