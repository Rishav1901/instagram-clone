/**
 * Search — routed by Spring Cloud Gateway /api/search/**
 * Both Auth and PostManage microservices contribute to search results.
 *
 * Endpoints:
 *   GET /search?q={query}           Combined results → { message, data: { users, hashtags } }
 *   GET /search/users?q={query}     Users only       → { message, data: User[] }
 *   GET /search/hashtags?q={query}  Hashtags only    → { message, data: Hashtag[] }
 */
import api from '../api/axiosConfig';

export const searchService = {
  search:         (q: string) => api.get('/search',          { params: { q } }),
  searchUsers:    (q: string) => api.get('/search/users',    { params: { q } }),
  searchHashtags: (q: string) => api.get('/search/hashtags', { params: { q } }),
};
