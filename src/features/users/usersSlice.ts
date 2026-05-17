import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { SearchResult } from '../../types/user';

const mockUsers: SearchResult[] = [
  { id: 'user-01', name: 'Ava Rivera', username: 'ava.rivera', avatar: 'https://i.pravatar.cc/150?img=28', bio: 'Lifestyle creator and designer.' },
  { id: 'user-02', name: 'Mia Lopez', username: 'mia.lo', avatar: 'https://i.pravatar.cc/150?img=45', bio: 'City photographer & explorer.' },
  { id: 'user-03', name: 'Leo Park', username: 'leopark', avatar: 'https://i.pravatar.cc/150?img=12', bio: 'Travel stories and coffee art.' },
];

interface UsersState {
  profiles: SearchResult[];
  loading: boolean;
  error: string | null;
}

const initialState: UsersState = {
  profiles: [],
  loading: false,
  error: null,
};

export const fetchUsers = createAsyncThunk('users/fetchUsers', async () => {
  return new Promise<SearchResult[]>((resolve) => setTimeout(() => resolve(mockUsers), 500));
});

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.profiles = action.payload;
      })
      .addCase(fetchUsers.rejected, (state) => {
        state.loading = false;
        state.error = 'Unable to load users.';
      });
  },
});

export default usersSlice.reducer;
