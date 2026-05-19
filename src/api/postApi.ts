import api from './axiosConfig';
import { ApiResponse } from '../types/api';
import { PostItem } from '../types/post';

// GET  /api/posts/feed
// GET  /api/posts/{postId}
// GET  /api/posts/{postId}/comments
// POST /api/posts                         multipart: part "post" (JSON) + part "files" (File[])
// GET  /api/users/{userId}                → user's posts
// DELETE /api/users/posts/{postId}        X-User-Id injected by interceptor
// POST /api/users/{postId}/likes          X-User-Id injected by interceptor
// DELETE /api/users/{postId}/likes        X-User-Id injected by interceptor
// POST /api/users/{postId}/comment        X-User-Id injected by interceptor
// POST /api/users/{postId}/savepost       X-User-Id injected by interceptor
// DELETE /api/users/{postId}/savepost     X-User-Id injected by interceptor

export interface CreatePostRequest {
  caption: string;
  hashtags?: string[];
  tags?: string[];
  privacy?: 'PUBLIC' | 'FOLLOWERS' | 'PRIVATE' | 'CUSTOM_AUDIENCE';
}

export interface CommentPayload {
  text: string;
}

export const postApi = {
  fetchFeed: () =>
    api.get<ApiResponse<PostItem[]>>('/posts/feed'),

  getPost: (postId: string) =>
    api.get<ApiResponse<PostItem>>(`/posts/${postId}`),

  getUserPosts: (userId: string) =>
    api.get<ApiResponse<PostItem[]>>(`/users/${userId}`),

  createPost: (request: CreatePostRequest, files: File[]) => {
    const form = new FormData();
    form.append('post', new Blob([JSON.stringify(request)], { type: 'application/json' }));
    files.forEach((f) => form.append('files', f));
    return api.post<ApiResponse<PostItem>>('/posts', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  deletePost: (postId: string) =>
    api.delete<ApiResponse<null>>(`/users/posts/${postId}`),

  likePost: (postId: string) =>
    api.post<ApiResponse<null>>(`/users/${postId}/likes`),

  unlikePost: (postId: string) =>
    api.delete<ApiResponse<null>>(`/users/${postId}/likes`),

  addComment: (postId: string, payload: CommentPayload) =>
    api.post<ApiResponse<any>>(`/users/${postId}/comment`, payload),

  savePost: (postId: string) =>
    api.post<ApiResponse<null>>(`/users/${postId}/savepost`),

  unsavePost: (postId: string) =>
    api.delete<ApiResponse<null>>(`/users/${postId}/savepost`),

  getComments: (postId: string) =>
    api.get<any[]>(`/posts/${postId}/comment`),

  getSavedPosts: () =>
    api.get<ApiResponse<PostItem[]>>('/users/saved'),
};
