/**
 * Follow Microservice slice — manages follow/unfollow state.
 * Maps to Follow Microservice (:8083) via Gateway.
 */
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { followService } from '../../services/followService';
import { UserProfile } from '../../types/auth';

interface FollowState {
  following:   UserProfile[];
  followers:   UserProfile[];
  isFollowing: boolean;
  loading:     boolean;
  error:       string | null;
}

const initialState: FollowState = {
  following:   [],
  followers:   [],
  isFollowing: false,
  loading:     false,
  error:       null,
};

export const followUser = createAsyncThunk(
  'follow/followUser',
  async (userId: string, { rejectWithValue }) => {
    try {
      await followService.follow(userId);
      return userId;
    } catch (err: any) {
      return rejectWithValue(err?.message ?? 'Failed to follow');
    }
  }
);

export const unfollowUser = createAsyncThunk(
  'follow/unfollowUser',
  async (userId: string, { rejectWithValue }) => {
    try {
      await followService.unfollow(userId);
      return userId;
    } catch (err: any) {
      return rejectWithValue(err?.message ?? 'Failed to unfollow');
    }
  }
);

export const checkFollowing = createAsyncThunk(
  'follow/checkFollowing',
  async (userId: string) => {
    try {
      const res = await followService.isFollowing(userId);
      return Boolean((res.data as any)?.data?.isFollowing);
    } catch {
      return false;
    }
  }
);

export const fetchFollowing = createAsyncThunk(
  'follow/fetchFollowing',
  async (userId: string | undefined) => {
    try {
      const res = await followService.getFollowing(userId);
      return ((res.data as any)?.data ?? []) as UserProfile[];
    } catch {
      return [] as UserProfile[];
    }
  }
);

export const fetchFollowers = createAsyncThunk(
  'follow/fetchFollowers',
  async (userId: string | undefined) => {
    try {
      const res = await followService.getFollowers(userId);
      return ((res.data as any)?.data ?? []) as UserProfile[];
    } catch {
      return [] as UserProfile[];
    }
  }
);

const followSlice = createSlice({
  name: 'follow',
  initialState,
  reducers: {
    setIsFollowing(state, action: PayloadAction<boolean>) {
      state.isFollowing = action.payload;
    },
    resetFollow(state) {
      state.isFollowing = false;
      state.following   = [];
      state.followers   = [];
    },
  },
  extraReducers(builder) {
    builder
      .addCase(followUser.pending,   (state) => { state.loading = true; state.error = null; })
      .addCase(followUser.fulfilled, (state) => { state.loading = false; state.isFollowing = true; })
      .addCase(followUser.rejected,  (state, a) => { state.loading = false; state.error = a.payload as string; })

      .addCase(unfollowUser.pending,   (state) => { state.loading = true; state.error = null; })
      .addCase(unfollowUser.fulfilled, (state) => { state.loading = false; state.isFollowing = false; })
      .addCase(unfollowUser.rejected,  (state, a) => { state.loading = false; state.error = a.payload as string; })

      .addCase(checkFollowing.fulfilled, (state, a) => { state.isFollowing = a.payload; })

      .addCase(fetchFollowing.pending,   (state) => { state.loading = true; })
      .addCase(fetchFollowing.fulfilled, (state, a) => { state.loading = false; state.following = a.payload; })

      .addCase(fetchFollowers.pending,   (state) => { state.loading = true; })
      .addCase(fetchFollowers.fulfilled, (state, a) => { state.loading = false; state.followers = a.payload; });
  },
});

export const { setIsFollowing, resetFollow } = followSlice.actions;
export default followSlice.reducer;
