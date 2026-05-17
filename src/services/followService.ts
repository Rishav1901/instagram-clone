/**
 * Follow Microservice — Spring Boot :8083, via Gateway /api/follow/**
 *
 * Endpoints:
 *   POST   /follow/{userId}              Follow                 → { message, data: null }
 *   DELETE /follow/{userId}              Unfollow               → { message, data: null }
 *   GET    /follow/following             My following list      → { message, data: User[] }
 *   GET    /follow/followers             My followers list      → { message, data: User[] }
 *   GET    /follow/{userId}/following    A user's following     → { message, data: User[] }
 *   GET    /follow/{userId}/followers    A user's followers     → { message, data: User[] }
 *   GET    /follow/check/{userId}        isFollowing check      → { message, data: { isFollowing: boolean } }
 */
import api from '../api/axiosConfig';

export const followService = {
  follow:   (userId: string) => api.post(`/follow/${userId}`),
  unfollow: (userId: string) => api.delete(`/follow/${userId}`),

  // Omit userId to get the current user's own list (resolved from JWT)
  getFollowing: (userId?: string) =>
    userId ? api.get(`/follow/${userId}/following`) : api.get('/follow/following'),
  getFollowers: (userId?: string) =>
    userId ? api.get(`/follow/${userId}/followers`) : api.get('/follow/followers'),

  isFollowing: (userId: string) => api.get(`/follow/check/${userId}`),
};
