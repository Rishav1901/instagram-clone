import bcrypt from 'bcryptjs';
import { registerRequest, loginRequest, profileRequest } from '../api/authApi';
import { setToken, removeToken } from '../utils/token';

export const authService = {
  /**
   * US 02 — Login
   * Hashes password with bcrypt before sending to the Authentication Microservice.
   * Backend must return: { message, data: { token: string, user: UserProfile } }
   */
  login: async (username: string, password: string) => {
    // Skip expensive bcrypt in development — mock ignores the password anyway
    const hashedPassword = process.env.NODE_ENV === 'development'
      ? password
      : await bcrypt.hash(password, 10);
    const response = await loginRequest({ username, password: hashedPassword });

    const data = response.data?.data as { token: string; user: any } | undefined;
    if (!data?.token || !data?.user) {
      throw new Error('Unexpected response from server. Please try again.');
    }

    setToken(data.token);
    return { user: data.user, token: data.token };
  },

  /**
   * US 01 — Register
   * Hashes password before sending to Authentication Microservice.
   * Backend must return: { message, data: { token: string, user: UserProfile } }
   */
  register: async (payload: {
    name: string;
    email: string;
    username: string;
    password: string;
  }) => {
    const hashedPassword = process.env.NODE_ENV === 'development'
      ? payload.password
      : await bcrypt.hash(payload.password, 10);
    const response = await registerRequest({ ...payload, password: hashedPassword });

    const data = response.data?.data as { token: string; user: any } | undefined;
    if (!data?.token || !data?.user) {
      throw new Error('Unexpected response from server. Please try again.');
    }

    setToken(data.token);
    return { user: data.user, token: data.token };
  },

  /**
   * Auto-login — loads profile from stored JWT on app boot.
   * Backend must return: { message, data: UserProfile }
   */
  loadProfile: async () => {
    const response = await profileRequest();
    const user = response.data?.data;
    if (!user) throw new Error('Failed to load profile.');
    return user;
  },

  logout: () => {
    removeToken();
  },
};
