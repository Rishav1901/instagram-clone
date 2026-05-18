// Frontend-friendly shape used throughout the app
export interface UserProfile {
  id: string;               // mapped from userId (Long)
  name: string;             // mapped from fullName
  username: string;
  email?: string;           // present after updateProfile; absent from UserProfileDTO
  bio?: string;
  website?: string;
  avatar?: string;          // URL to profile-picture endpoint, or undefined if not set
  followersCount: number;
  followingCount: number;
  postsCount: number;
}

// What the backend returns on POST /auth/login and POST /auth/register (login only)
export interface JwtAuthResponse {
  accessToken:  string;
  refreshToken: string;
  userId:       number;
  username:     string;
}

export interface AuthState {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}
