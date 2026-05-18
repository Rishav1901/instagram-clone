import React, { createContext, useCallback, useContext, useReducer } from 'react';
import {
  loginRequest,
  registerRequest,
  getUserProfileRequest,
  updateProfileRequest,
  mapUserProfileDTO,
} from '../api/authApi';
import {
  setToken, removeToken, getToken,
  setUserId, removeUserId,
  setUsername, getUsername, removeUsername,
  setRefreshToken, removeRefreshToken,
} from '../utils/token';
import { UserProfile } from '../types/auth';

// ─── State ──────────────────────────────────────────────────────────────────

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  createPostOpen: boolean;
}

// ─── Actions ────────────────────────────────────────────────────────────────

type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: { user: UserProfile; token: string } }
  | { type: 'AUTH_ERROR';   payload: string }
  | { type: 'AUTH_RESET' }                     // loading done, no error (e.g. after register)
  | { type: 'LOGOUT' }
  | { type: 'SET_USER';     payload: UserProfile }
  | { type: 'CLEAR_ERROR' }
  | { type: 'OPEN_CREATE_POST' }
  | { type: 'CLOSE_CREATE_POST' };

function reducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, loading: true, error: null };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        loading: false,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        error: null,
      };
    case 'AUTH_ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'AUTH_RESET':
      return { ...state, loading: false, error: null };
    case 'LOGOUT':
      return { ...state, user: null, token: null, isAuthenticated: false, error: null };
    case 'SET_USER':
      return { ...state, user: action.payload, isAuthenticated: true, loading: false };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'OPEN_CREATE_POST':
      return { ...state, createPostOpen: true };
    case 'CLOSE_CREATE_POST':
      return { ...state, createPostOpen: false };
    default:
      return state;
  }
}

// ─── Context value type ──────────────────────────────────────────────────────

interface AuthContextValue extends AuthState {
  login:           (username: string, password: string) => Promise<void>;
  register:        (payload: { name: string; email: string; username: string; password: string }) => Promise<void>;
  logout:          () => void;
  loadProfile:     () => Promise<void>;
  updateUser:      (updates: Partial<UserProfile>) => Promise<void>;
  clearError:      () => void;
  openCreatePost:  () => void;
  closeCreatePost: () => void;
}

// ─── Context ─────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ────────────────────────────────────────────────────────────────

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, {
    user: null,
    token: getToken(),
    isAuthenticated: Boolean(getToken()),
    loading: false,
    error: null,
    createPostOpen: false,
  });

  // POST /auth/login → get JWT → fetch full profile → AUTH_SUCCESS
  const login = useCallback(async (username: string, password: string) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const res  = await loginRequest({ username, password });
      const jwt  = res.data;
      if (!jwt?.accessToken) throw new Error('Unexpected response from server.');

      setToken(jwt.accessToken);
      setRefreshToken(jwt.refreshToken);
      setUserId(String(jwt.userId));
      setUsername(jwt.username);

      // Fetch full profile (followersCount, bio, avatar etc.)
      const profileRes = await getUserProfileRequest(jwt.username);
      const user = mapUserProfileDTO(profileRes.data);

      dispatch({ type: 'AUTH_SUCCESS', payload: { user, token: jwt.accessToken } });
    } catch (err: any) {
      const msg = err?.message || 'Failed to login';
      dispatch({ type: 'AUTH_ERROR', payload: msg });
      throw new Error(msg);
    }
  }, []);

  // POST /auth/register → success message (user must log in separately)
  const register = useCallback(
    async (payload: { name: string; email: string; username: string; password: string }) => {
      dispatch({ type: 'AUTH_START' });
      try {
        await registerRequest(payload);
        dispatch({ type: 'AUTH_RESET' });
      } catch (err: any) {
        const msg = err?.message || 'Failed to register';
        dispatch({ type: 'AUTH_ERROR', payload: msg });
        throw new Error(msg);
      }
    },
    []
  );

  const logout = useCallback(() => {
    removeToken();
    removeRefreshToken();
    removeUserId();
    removeUsername();
    dispatch({ type: 'LOGOUT' });
  }, []);

  // Restore session after page refresh using stored username
  const loadProfile = useCallback(async () => {
    if (!getToken()) return;
    const storedUsername = getUsername();
    if (!storedUsername) {
      // Old session without stored username — clear and force re-login
      removeToken();
      dispatch({ type: 'LOGOUT' });
      return;
    }
    dispatch({ type: 'AUTH_START' });
    try {
      const res  = await getUserProfileRequest(storedUsername);
      const user = mapUserProfileDTO(res.data);
      setUserId(String(user.id));
      dispatch({ type: 'SET_USER', payload: user });
    } catch (err: any) {
      dispatch({ type: 'AUTH_ERROR', payload: err?.message || 'Unable to load profile' });
    }
  }, []);

  // PUT /users/profile — merge response with existing user to preserve counts & avatar
  const updateUser = useCallback(async (updates: Partial<UserProfile>) => {
    try {
      const res = await updateProfileRequest({
        fullName: updates.name,
        email:    updates.email,
        bio:      updates.bio,
      });
      const dto     = res.data;
      const current = state.user;
      const merged: UserProfile = {
        id:             current?.id             ?? String(dto?.userId ?? ''),
        name:           dto?.fullName           ?? current?.name    ?? '',
        username:       dto?.username           ?? current?.username ?? '',
        email:          dto?.email              ?? current?.email,
        bio:            dto?.bio                ?? current?.bio,
        website:        current?.website,
        avatar:         current?.avatar,        // preserve existing avatar URL
        followersCount: current?.followersCount ?? 0,
        followingCount: current?.followingCount ?? 0,
        postsCount:     current?.postsCount     ?? 0,
      };
      dispatch({ type: 'SET_USER', payload: merged });
    } catch (err: any) {
      throw new Error(err?.message || 'Failed to update profile');
    }
  }, [state.user]);

  const clearError      = useCallback(() => dispatch({ type: 'CLEAR_ERROR' }), []);
  const openCreatePost  = useCallback(() => dispatch({ type: 'OPEN_CREATE_POST' }), []);
  const closeCreatePost = useCallback(() => dispatch({ type: 'CLOSE_CREATE_POST' }), []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        loadProfile,
        updateUser,
        clearError,
        openCreatePost,
        closeCreatePost,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
