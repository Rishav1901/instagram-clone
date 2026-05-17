import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import postsReducer from '../features/posts/postsSlice';
import usersReducer from '../features/users/usersSlice';
import searchReducer from '../features/search/searchSlice';
import themeReducer from '../features/theme/themeSlice';
import followReducer from '../features/follow/followSlice';

export const store = configureStore({
  reducer: {
    auth:   authReducer,
    posts:  postsReducer,
    users:  usersReducer,
    search: searchReducer,
    theme:  themeReducer,
    follow: followReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
