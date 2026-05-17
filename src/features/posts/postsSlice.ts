/**
 * Posts slice — maps to PostManage Microservice (:8082) via Gateway.
 *
 * API contract (Spring Boot envelope: { message, data }):
 *   GET    /posts/feed          → data: PostItem[]
 *   GET    /posts/trending      → data: PostItem[]
 *   POST   /posts               → data: PostItem
 *   DELETE /posts/{id}          → data: null
 *   PUT    /posts/{id}/like     → data: null
 *   DELETE /posts/{id}/like     → data: null
 *   GET    /posts/user/{userId} → data: PostItem[]
 */
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { postService } from '../../services/postService';
import { PostItem } from '../../types/post';

// Graceful fallback displayed while the backend is not yet connected
const FALLBACK_POSTS: PostItem[] = [
  {
    id: 'post-01',
    author: { id: 'u1', name: 'Alex Rivera', username: 'alex_rivera', avatar: 'https://i.pravatar.cc/150?img=11' },
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1000&q=80',
    caption: 'Sunrise street views and summer moods. #citylife',
    hashtags: ['citylife', 'sunrise'],
    likes: 1254, comments: 38,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    isSaved: false, isLiked: false, privacy: 'public',
  },
  {
    id: 'post-02',
    author: { id: 'u2', name: 'Priya Sharma', username: 'priya.sharma', avatar: 'https://i.pravatar.cc/150?img=47' },
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=80',
    caption: 'Creative moments under soft lighting. ✨ #photography',
    hashtags: ['photography'],
    likes: 892, comments: 19,
    createdAt: new Date(Date.now() - 18000000).toISOString(),
    isSaved: true, isLiked: false, privacy: 'public',
  },
  {
    id: 'post-03',
    author: { id: 'u3', name: 'Marcus Chen', username: 'marcus_chen', avatar: 'https://i.pravatar.cc/150?img=52' },
    image: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=1000&q=80',
    caption: 'Golden hour never disappoints. 🌅 #travel #goldenhour',
    hashtags: ['travel', 'goldenhour'],
    likes: 2100, comments: 74,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    isSaved: false, isLiked: false, privacy: 'public',
  },
];

interface PostsState {
  feed:           PostItem[];
  trending:       PostItem[];
  userPosts:      PostItem[];
  loading:        boolean;
  error:          string | null;
  createPostOpen: boolean;
}

const initialState: PostsState = {
  feed:           [],
  trending:       [],
  userPosts:      [],
  loading:        false,
  error:          null,
  createPostOpen: false,
};

export const fetchFeed = createAsyncThunk('posts/fetchFeed', async () => {
  try {
    const res = await postService.fetchPosts();
    return ((res.data as any)?.data ?? FALLBACK_POSTS) as PostItem[];
  } catch {
    return FALLBACK_POSTS;
  }
});

export const fetchTrending = createAsyncThunk('posts/fetchTrending', async () => {
  try {
    const res = await postService.fetchTrending();
    return ((res.data as any)?.data ?? [...FALLBACK_POSTS].reverse()) as PostItem[];
  } catch {
    return [...FALLBACK_POSTS].reverse();
  }
});

export const fetchUserPosts = createAsyncThunk(
  'posts/fetchUserPosts',
  async (userId: string) => {
    try {
      const res = await postService.getUserPosts(userId);
      return ((res.data as any)?.data ?? []) as PostItem[];
    } catch {
      return [] as PostItem[];
    }
  }
);

export const createPost = createAsyncThunk(
  'posts/createPost',
  async (
    payload: { image: string; caption: string; hashtags: string[]; privacy: string; authorId?: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await postService.createPost(payload);
      return (res.data as any)?.data as PostItem;
    } catch (err: any) {
      return rejectWithValue(err?.message ?? 'Failed to create post');
    }
  }
);

export const deletePost = createAsyncThunk(
  'posts/deletePost',
  async (postId: string, { rejectWithValue }) => {
    try {
      await postService.deletePost(postId);
      return postId;
    } catch (err: any) {
      return rejectWithValue(err?.message ?? 'Failed to delete post');
    }
  }
);

// Optimistic toggle — calls API, rolls back on failure
export const likePost = createAsyncThunk(
  'posts/likePost',
  async (payload: { postId: string; liked: boolean }, { rejectWithValue }) => {
    try {
      if (payload.liked) {
        await postService.likePost(payload.postId);
      } else {
        await postService.unlikePost(payload.postId);
      }
      return payload;
    } catch (err: any) {
      return rejectWithValue(err?.message ?? 'Failed to update like');
    }
  }
);

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    // Optimistic like update applied immediately before API returns
    toggleLikeOptimistic(state, action: PayloadAction<{ postId: string; liked: boolean }>) {
      const applyTo = (list: PostItem[]) => {
        const p = list.find((x) => x.id === action.payload.postId);
        if (p) { p.isLiked = action.payload.liked; p.likes += action.payload.liked ? 1 : -1; }
      };
      applyTo(state.feed);
      applyTo(state.trending);
      applyTo(state.userPosts);
    },
    openCreatePost(state)  { state.createPostOpen = true; },
    closeCreatePost(state) { state.createPostOpen = false; },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchFeed.pending,    (state) => { state.loading = true; state.error = null; })
      .addCase(fetchFeed.fulfilled,  (state, a) => { state.feed = a.payload; state.loading = false; })
      .addCase(fetchFeed.rejected,   (state) => { state.loading = false; state.error = 'Unable to load feed.'; })

      .addCase(fetchTrending.pending,   (state) => { state.loading = true; })
      .addCase(fetchTrending.fulfilled, (state, a) => { state.trending = a.payload; state.loading = false; })
      .addCase(fetchTrending.rejected,  (state) => { state.loading = false; })

      .addCase(fetchUserPosts.pending,   (state) => { state.loading = true; })
      .addCase(fetchUserPosts.fulfilled, (state, a) => { state.userPosts = a.payload; state.loading = false; })
      .addCase(fetchUserPosts.rejected,  (state) => { state.loading = false; })

      .addCase(createPost.fulfilled, (state, a) => {
        if (a.payload) state.feed.unshift(a.payload);
      })
      .addCase(deletePost.fulfilled, (state, a) => {
        state.feed      = state.feed.filter((p) => p.id !== a.payload);
        state.userPosts = state.userPosts.filter((p) => p.id !== a.payload);
      })
      // Roll back optimistic update on like failure
      .addCase(likePost.rejected, (state, a) => {
        const { postId, liked } = (a.meta.arg as any);
        const rollback = (list: PostItem[]) => {
          const p = list.find((x) => x.id === postId);
          if (p) { p.isLiked = !liked; p.likes += liked ? -1 : 1; }
        };
        rollback(state.feed);
        rollback(state.trending);
        rollback(state.userPosts);
      });
  },
});

export const { toggleLikeOptimistic, openCreatePost, closeCreatePost } = postsSlice.actions;
export default postsSlice.reducer;
