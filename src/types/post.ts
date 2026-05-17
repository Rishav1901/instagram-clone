export interface PostItem {
  id:       string;
  author: {
    id:       string;
    name:     string;
    username: string;
    avatar:   string;
  };
  image:     string;
  videoUrl?: string;              // optional video (US 03)
  caption:   string;
  hashtags?: string[];            // extracted hashtags (US 03, US 06)
  likes:     number;
  comments:  number;
  createdAt: string;
  isSaved?:  boolean;
  isLiked?:  boolean;             // server-side liked state
  privacy?:  'public' | 'followers' | 'private';  // US 03 privacy
}
