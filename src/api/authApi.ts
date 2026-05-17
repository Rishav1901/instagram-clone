import api from './axiosConfig';
import { ApiResponse } from '../types/api';

// Authentication Microservice endpoints — all routed via Spring Cloud Gateway
// Gateway URL is set via REACT_APP_API_URL in .env (default: http://localhost:8080/api)

export const loginRequest = (payload: { username: string; password: string }) =>
  api.post<ApiResponse<{ token: string; user: any }>>('/auth/login', payload);

export const registerRequest = (payload: {
  name:     string;
  email:    string;
  username: string;
  password: string;
}) => api.post<ApiResponse<{ token: string; user: any }>>('/auth/register', payload);

export const profileRequest = () =>
  api.get<ApiResponse<any>>('/auth/profile');

export const forgotPasswordRequest = (email: string) =>
  api.post<ApiResponse<null>>('/auth/forgot-password', { email });

export const resetPasswordRequest = (payload: { token: string; newPassword: string }) =>
  api.post<ApiResponse<null>>('/auth/reset-password', payload);
