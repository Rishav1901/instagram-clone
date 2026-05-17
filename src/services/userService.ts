import api from '../api/axiosConfig';

// Authentication Microservice — user profile management
export const userService = {
  getMe:          ()              => api.get('/auth/profile'),
  updateProfile:  (data: any)     => api.put('/auth/profile', data),
  getUserByName:  (username: string) => api.get(`/auth/users/${username}`),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/auth/password', data),
};
