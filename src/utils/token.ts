import {
  STORAGE_TOKEN_KEY,
  STORAGE_THEME_KEY,
  STORAGE_USER_ID_KEY,
  STORAGE_USERNAME_KEY,
  STORAGE_REFRESH_TOKEN_KEY,
} from '../constants/app';

export const setToken    = (token: string) => localStorage.setItem(STORAGE_TOKEN_KEY, token);
export const getToken    = ()              => localStorage.getItem(STORAGE_TOKEN_KEY);
export const removeToken = ()              => localStorage.removeItem(STORAGE_TOKEN_KEY);

export const setUserId    = (id: string) => localStorage.setItem(STORAGE_USER_ID_KEY, id);
export const getUserId    = ()           => localStorage.getItem(STORAGE_USER_ID_KEY);
export const removeUserId = ()           => localStorage.removeItem(STORAGE_USER_ID_KEY);

export const setUsername    = (u: string) => localStorage.setItem(STORAGE_USERNAME_KEY, u);
export const getUsername    = ()          => localStorage.getItem(STORAGE_USERNAME_KEY);
export const removeUsername = ()          => localStorage.removeItem(STORAGE_USERNAME_KEY);

export const setRefreshToken    = (t: string) => localStorage.setItem(STORAGE_REFRESH_TOKEN_KEY, t);
export const getRefreshToken    = ()           => localStorage.getItem(STORAGE_REFRESH_TOKEN_KEY);
export const removeRefreshToken = ()           => localStorage.removeItem(STORAGE_REFRESH_TOKEN_KEY);

export const setThemePreference = (theme: 'light' | 'dark') =>
  localStorage.setItem(STORAGE_THEME_KEY, theme);

export const getThemePreference = (): 'light' | 'dark' => {
  const stored = localStorage.getItem(STORAGE_THEME_KEY);
  return stored === 'dark' ? 'dark' : 'light';
};
