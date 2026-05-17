import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authService } from '../../services/authService';
import { AuthState, UserProfile } from '../../types/auth';
import { STORAGE_TOKEN_KEY } from '../../constants/app';
import { SEED_USERS } from '../../mocks/data';

const storedToken = localStorage.getItem(STORAGE_TOKEN_KEY);

const initialState: AuthState = {
  user: null,
  token: storedToken,
  loading: false,
  error: null,
  isAuthenticated: Boolean(storedToken),
};

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (payload: { username: string; password: string }, { rejectWithValue }) => {
    try {
      return await authService.login(payload.username, payload.password);
    } catch (error: any) {
      // In development: if the API/mock fails for any reason, fall back to seed data
      // so login always works without needing a running backend
      if (process.env.NODE_ENV === 'development') {
        // Check seed users first (by username or email)
        const match = SEED_USERS.find(
          (u) => u.username === payload.username || u.email === payload.username
        );
        const user = match ?? {
          id:             `u${Date.now()}`,
          name:           payload.username,
          username:       payload.username,
          email:          `${payload.username}@demo.local`,
          password:       'hashed',
          avatar:         `https://i.pravatar.cc/150?u=${payload.username}`,
          bio:            '',
          website:        '',
          followersCount: 0,
          followingCount: 0,
          postsCount:     0,
        };
        if (!match) SEED_USERS.push(user as any);
        const token = `mock_${btoa(user.id)}`;
        localStorage.setItem(STORAGE_TOKEN_KEY, token);
        const { password: _pw, ...safeUser } = user;
        return { user: safeUser, token };
      }
      return rejectWithValue(error?.message || 'Failed to login');
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (
    payload: { name: string; email: string; username: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      return await authService.register(payload);
    } catch (error: any) {
      // In development: if API/mock fails, create user in local seed data
      if (process.env.NODE_ENV === 'development') {
        const taken = SEED_USERS.find(
          (u) => u.username === payload.username || u.email === payload.email
        );
        if (taken) {
          return rejectWithValue(
            taken.username === payload.username
              ? 'Username is already taken.'
              : 'Email is already registered.'
          );
        }
        const newUser = {
          id:             `u${Date.now()}`,
          name:           payload.name,
          username:       payload.username,
          email:          payload.email,
          password:       'hashed',
          avatar:         `https://i.pravatar.cc/150?u=${payload.username}`,
          bio:            '',
          website:        '',
          followersCount: 0,
          followingCount: 0,
          postsCount:     0,
        };
        SEED_USERS.push(newUser);
        const token = `mock_${btoa(newUser.id)}`;
        localStorage.setItem(STORAGE_TOKEN_KEY, token);
        const { password: _pw, ...safeUser } = newUser;
        return { user: safeUser, token };
      }
      return rejectWithValue(error?.message || 'Failed to register');
    }
  }
);

export const loadProfile = createAsyncThunk('auth/loadProfile', async (_, { rejectWithValue }) => {
  try {
    return await authService.loadProfile();
  } catch (error: any) {
    // Dev fallback: decode the stored token to find the user in seed data.
    // Covers both seed users and users registered via the local fallback.
    if (process.env.NODE_ENV === 'development') {
      const token = localStorage.getItem(STORAGE_TOKEN_KEY);
      if (token?.startsWith('mock_')) {
        try {
          const id = atob(token.replace('mock_', ''));
          const found = SEED_USERS.find((u) => u.id === id);
          if (found) {
            const { password: _pw, ...safeUser } = found;
            return safeUser;
          }
        } catch { /* ignore decode errors */ }
      }
    }
    return rejectWithValue(error?.message || 'Unable to load profile');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      authService.logout();
    },
    clearAuthError(state) {
      state.error = null;
    },
    setUser(state, action: PayloadAction<UserProfile>) {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(loadProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(loadProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loadProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { logout, clearAuthError, setUser } = authSlice.actions;
export default authSlice.reducer;
