/**
 * TrendingPosts Microservice — Spring Boot :8084, via Gateway
 *
 * Endpoints:
 *   GET /posts/trending              Top trending posts  → { message, data: Post[] }
 *   GET /posts/trending?filter=recent By recency         → { message, data: Post[] }
 *   GET /trending/hashtags           Trending hashtags   → { message, data: Hashtag[] }
 *   GET /users/top                   Top creators        → { message, data: User[] }
 */
import api from '../api/axiosConfig';

export const trendingService = {
  getTrending:    (filter: 'popular' | 'recent' = 'popular') =>
    api.get('/posts/trending', { params: { filter } }),
  getTrendingHashtags: () => api.get('/search/hashtags', { params: { q: '' } }),
  getTopCreators: ()      => api.get('/users/top'),
};
