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

export interface TrendingItem {
  id: string;
  title: string;
  count: string;
  description: string;
}
