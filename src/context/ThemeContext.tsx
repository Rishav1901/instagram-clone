import React, { createContext, useCallback, useContext, useReducer } from 'react';
import { getThemePreference, setThemePreference } from '../utils/token';

// ─── State ───────────────────────────────────────────────────────────────────

type ThemeMode = 'light' | 'dark';

interface ThemeState {
  mode: ThemeMode;
}

type ThemeAction =
  | { type: 'TOGGLE' }
  | { type: 'SET'; payload: ThemeMode };

function reducer(state: ThemeState, action: ThemeAction): ThemeState {
  switch (action.type) {
    case 'TOGGLE': {
      const next: ThemeMode = state.mode === 'light' ? 'dark' : 'light';
      setThemePreference(next);
      return { mode: next };
    }
    case 'SET':
      setThemePreference(action.payload);
      return { mode: action.payload };
    default:
      return state;
  }
}

// ─── Context ─────────────────────────────────────────────────────────────────

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (t: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

// ─── Provider ────────────────────────────────────────────────────────────────

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, { mode: getThemePreference() });

  const toggleTheme = useCallback(() => dispatch({ type: 'TOGGLE' }), []);
  const setTheme = useCallback((t: ThemeMode) => dispatch({ type: 'SET', payload: t }), []);

  return (
    <ThemeContext.Provider value={{ theme: state.mode, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};
