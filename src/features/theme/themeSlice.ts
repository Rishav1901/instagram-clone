import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { getThemePreference, setThemePreference } from '../../utils/token';

interface ThemeState {
  mode: 'light' | 'dark';
}

const initialState: ThemeState = {
  mode: getThemePreference(),
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    toggleTheme(state) {
      state.mode = state.mode === 'light' ? 'dark' : 'light';
      setThemePreference(state.mode);
    },
    setTheme(state, action: PayloadAction<'light' | 'dark'>) {
      state.mode = action.payload;
      setThemePreference(action.payload);
    },
  },
});

export const { toggleTheme, setTheme } = themeSlice.actions;
export default themeSlice.reducer;
