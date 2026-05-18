import api from './axiosConfig';
import { ApiResponse } from '../types/api';
import { Hashtag, SearchResult, SearchResults } from '../types/user';

// GET  /api/search?q=
// GET  /api/search/users?q=
// GET  /api/search/hashtags?q=
// POST /api/search/history          { query, userId }
// GET  /api/search/history/{userId}

export const searchApi = {
  searchAll: (query: string) =>
    api.get<ApiResponse<SearchResults>>('/search', { params: { q: query } }),

  searchUsers: (query: string) =>
    api.get<ApiResponse<SearchResult[]>>('/search/users', { params: { q: query } }),

  searchHashtags: (query: string) =>
    api.get<ApiResponse<Hashtag[]>>('/search/hashtags', { params: { q: query } }),

  saveSearchHistory: (userId: string, query: string) =>
    api.post<ApiResponse<null>>('/search/history', { userId, query }),

  getSearchHistory: (userId: string) =>
    api.get<ApiResponse<string[]>>(`/search/history/${userId}`),
};
