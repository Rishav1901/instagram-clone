// Application-wide constants
export const APP_NAME = 'Instagram';

/**
 * All frontend requests go through the Spring Cloud Gateway (port 8080).
 * The gateway routes them to the correct microservice via Consul:
 *   /api/auth/**      → Auth Microservice       :8081
 *   /api/posts/**     → PostManage Microservice  :8082
 *   /api/follow/**    → Follow Microservice      :8083
 *   /api/trending/**  → TrendingPosts Microservice :8084
 *   /api/search/**    → routed by gateway
 *   /api/users/**     → Auth Microservice        :8081
 */
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

export const STORAGE_TOKEN_KEY         = 'instagram_token';
export const STORAGE_THEME_KEY         = 'instagram_theme';
export const STORAGE_USER_ID_KEY       = 'instagram_user_id';
export const STORAGE_USERNAME_KEY      = 'instagram_username';
export const STORAGE_REFRESH_TOKEN_KEY = 'instagram_refresh_token';
