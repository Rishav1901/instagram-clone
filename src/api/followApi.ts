import api from './axiosConfig';
import { ApiResponse } from '../types/api';
import { NotificationItem } from '../types/user';
import { getUserId } from '../utils/token';

// POST /api/follows  { followerId, followingId }
// DELETE /api/follows  { followerId, followingId }
// GET /api/follows/check?followerId=&followingId=
// GET /api/follows/following/{userId}  → number[] (IDs)
// GET /api/follows/count/{userId}
// GET /api/notifications/{userId}
// PUT /api/notifications/read/{id}

export interface FollowRequestDTO {
  followerId: string;
  followingId: string;
}

export interface FollowStatusResponse {
  isFollowing: boolean;
}

export interface FollowCountResponse {
  count: number;
}

function currentUserId(): string {
  const id = getUserId();
  if (!id) throw new Error('Not authenticated');
  return id;
}

export const followApi = {
  followUser: (followingId: string) =>
    api.post<ApiResponse<null>>('/follows', {
      followerId: currentUserId(),
      followingId,
    } as FollowRequestDTO),

  unfollowUser: (followingId: string) =>
    api.delete<ApiResponse<null>>('/follows', {
      data: { followerId: currentUserId(), followingId } as FollowRequestDTO,
    }),

  checkFollowStatus: (followingId: string) =>
    api.get<ApiResponse<FollowStatusResponse>>('/follows/check', {
      params: { followerId: currentUserId(), followingId },
    }),

  getFollowingIds: (userId: string) =>
    api.get<ApiResponse<string[]>>(`/follows/following/${userId}`),

  getFollowerIds: (userId: string) =>
    api.get<ApiResponse<string[]>>(`/follows/followers/${userId}`),

  getFollowerCount: (userId: string) =>
    api.get<ApiResponse<FollowCountResponse>>(`/follows/count/${userId}`),

  getNotifications: (userId: string) =>
    api.get<ApiResponse<NotificationItem[]>>(`/notifications/${userId}`),

  markNotificationRead: (notificationId: string) =>
    api.put<ApiResponse<null>>(`/notifications/read/${notificationId}`),
};
