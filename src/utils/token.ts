import { STORAGE_TOKEN_KEY, STORAGE_THEME_KEY } from '../constants/app';

export const setToken    = (token: string) => localStorage.setItem(STORAGE_TOKEN_KEY, token);
export const getToken    = ()              => localStorage.getItem(STORAGE_TOKEN_KEY);
export const removeToken = ()              => localStorage.removeItem(STORAGE_TOKEN_KEY);

export const setThemePreference = (theme: 'light' | 'dark') =>
  localStorage.setItem(STORAGE_THEME_KEY, theme);

export const getThemePreference = (): 'light' | 'dark' => {
  const stored = localStorage.getItem(STORAGE_THEME_KEY);
  return stored === 'dark' ? 'dark' : 'light';
};
