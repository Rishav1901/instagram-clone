export interface SearchResult {
  id: string;
  name: string;
  username: string;
  avatar: string;
  bio: string;
  followersCount?: number;
  followingCount?: number;
  postsCount?: number;
  website?: string;
}

export interface Hashtag {
  id: string;
  title: string;
  postsCount: number;
  popularity: number;
}

export interface SearchResults {
  users: SearchResult[];
  hashtags: Hashtag[];
}

export interface NotificationItem {
  id: string;
  userId: string;       // recipient user ID
  senderId: string;     // user who triggered the notification
  type: 'FOLLOW' | 'LIKE' | 'COMMENT';
  referenceId?: string; // postId or other resource ID
  message: string;      // human-readable text from backend
  read: boolean;
  createdAt: string;
}

export interface TrendingItem {
  id: string;
  title: string;
  count: string;
  description: string;
}
