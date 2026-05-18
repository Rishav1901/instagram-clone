import api from './axiosConfig';
import { JwtAuthResponse, UserProfile } from '../types/auth';
import { API_BASE_URL } from '../constants/app';

// ─── Request / Response shapes ───────────────────────────────────────────────

export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload {
  name:     string;
  email:    string;
  username: string;
  password: string;
}

export interface PasswordResetPayload {
  token:       string;
  newPassword: string;
}

// What PUT /api/users/profile accepts
export interface UserUpdatePayload {
  fullName?: string;
  email?:    string;
  bio?:      string;
}

// ─── Mapper: backend UserProfileDTO → frontend UserProfile ───────────────────
// Backend UserProfileDTO fields: userId, username, fullName, bio, profilePicture,
//   followersCount, followingCount
// Backend UserDTO fields: userId, username, fullName, email, bio

export function mapUserProfileDTO(dto: any): UserProfile {
  const userId = dto?.userId ?? dto?.id;
  return {
    id:             String(userId ?? ''),
    name:           dto?.fullName ?? dto?.name ?? '',
    username:       dto?.username ?? '',
    email:          dto?.email,
    bio:            dto?.bio,
    website:        dto?.website,
    // Use the profile-picture URL endpoint; if profilePicture is null the endpoint
    // returns 400, so only build the URL when the field is non-null in the DTO.
    avatar:         dto?.profilePicture != null
                      ? `${API_BASE_URL}/auth/profile-picture/${userId}`
                      : undefined,
    followersCount: dto?.followersCount ?? 0,
    followingCount: dto?.followingCount ?? 0,
    postsCount:     dto?.postsCount     ?? 0,
  };
}

// ─── Auth endpoints (/api/auth/) ─────────────────────────────────────────────

// POST /api/auth/login → JwtAuthResponse (returned directly, no wrapper)
export const loginRequest = (payload: LoginPayload) =>
  api.post<JwtAuthResponse>('/auth/login', payload);

// POST /api/auth/register → string success message (user must log in separately)
export const registerRequest = (payload: RegisterPayload) =>
  api.post<string>('/auth/register', {
    fullName:        payload.name,
    username:        payload.username,
    email:           payload.email,
    password:        payload.password,
    confirmPassword: payload.password,   // frontend validates match before calling
  });

// POST /api/auth/refresh-token { refreshToken } → { accessToken, refreshToken }
export const refreshTokenRequest = (refreshToken: string) =>
  api.post<{ accessToken: string; refreshToken: string }>(
    '/auth/refresh-token',
    { refreshToken },
  );

// GET /api/auth/check-username?username= → boolean (true = available)
export const checkUsernameRequest = (username: string) =>
  api.get<boolean>('/auth/check-username', { params: { username } });

// POST /api/auth/forgot-password?email= → string message
export const forgotPasswordRequest = (email: string) =>
  api.post<string>('/auth/forgot-password', null, { params: { email } });

// POST /api/auth/reset-password { token, newPassword } → string message
export const resetPasswordRequest = (payload: PasswordResetPayload) =>
  api.post<string>('/auth/reset-password', payload);

// POST /api/auth/profile-picture?userId= with multipart field "file"
export const uploadProfilePictureRequest = (userId: string, file: File) => {
  const form = new FormData();
  form.append('file', file);
  return api.post<string>('/auth/profile-picture', form, {
    params: { userId },
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

// Helper: build the URL that serves a user's profile picture
// (GET /api/auth/profile-picture/{userId} returns image/jpeg bytes)
export const profilePictureUrl = (userId: string | number): string =>
  `${API_BASE_URL}/auth/profile-picture/${userId}`;

// ─── User endpoints (/api/users/) ────────────────────────────────────────────

// GET /api/users/{username} → UserProfileDTO (no wrapper)
export const getUserProfileRequest = (username: string) =>
  api.get<any>(`/users/${username}`);

// PUT /api/users/profile → UserDTO (no wrapper)
export const updateProfileRequest = (payload: UserUpdatePayload) =>
  api.put<any>('/users/profile', payload);

// GET /api/users/search?username={keyword} → UserDTO[]
export const searchUsersRequest = (keyword: string) =>
  api.get<any[]>('/users/search', { params: { username: keyword } });
