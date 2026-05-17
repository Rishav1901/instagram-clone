/**
 * Spring Boot Auth Microservice response shape.
 * POST /auth/login & POST /auth/register return:
 *   { message, data: { token: string, user: UserProfile } }
 * GET  /auth/profile, GET /auth/users/:username return:
 *   { message, data: UserProfile }
 */
export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  bio?: string;
  website?: string;
  avatar?: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
}

export interface AuthState {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}
