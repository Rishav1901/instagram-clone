import api from './axiosConfig';
import { ApiResponse } from '../types/api';
import { Hashtag } from '../types/user';
import { PostItem } from '../types/post';

// GET /api/trending/posts?limit=&sortBy=
// GET /api/trending/hashtags?limit=&sortBy=
// sortBy enum: TRENDING_SCORE | RECENCY | LIKES | COMMENTS | VIEWS | USAGE_COUNT

export type TrendingSortBy =
  | 'TRENDING_SCORE'
  | 'RECENCY'
  | 'LIKES'
  | 'COMMENTS'
  | 'VIEWS'
  | 'USAGE_COUNT';

export const trendingApi = {
  getTrendingPosts: (limit = 20, sortBy: TrendingSortBy = 'TRENDING_SCORE') =>
    api.get<ApiResponse<PostItem[]>>('/trending/posts', { params: { limit, sortBy } }),

  getTrendingHashtags: (limit = 20, sortBy: TrendingSortBy = 'USAGE_COUNT') =>
    api.get<ApiResponse<Hashtag[]>>('/trending/hashtags', { params: { limit, sortBy } }),
};
