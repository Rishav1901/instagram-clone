/**
 * Search slice — calls Search endpoints via Gateway.
 *
 * API contract:
 *   GET /search?q=        → data: { users: UserProfile[], hashtags: HashtagItem[] }
 *   GET /search/users?q=  → data: UserProfile[]
 *   GET /search/hashtags?q= → data: HashtagItem[]
 */
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { searchService } from '../../services/searchService';
import { SearchResult, TrendingItem } from '../../types/user';

// Fallback data shown while backend is not yet connected
const FALLBACK_USERS: SearchResult[] = [
  { id: 'u1', name: 'Alex Rivera',  username: 'alex_rivera',  avatar: 'https://i.pravatar.cc/150?img=11', bio: 'Photographer & explorer.' },
  { id: 'u2', name: 'Priya Sharma', username: 'priya.sharma', avatar: 'https://i.pravatar.cc/150?img=47', bio: 'Digital artist and creator.' },
  { id: 'u3', name: 'Marcus Chen',  username: 'marcus_chen',  avatar: 'https://i.pravatar.cc/150?img=52', bio: 'Travel stories and coffee.' },
  { id: 'u4', name: 'Sofia Patel',  username: 'sofia.patel',  avatar: 'https://i.pravatar.cc/150?img=44', bio: 'Lifestyle and wellness.' },
];

const FALLBACK_TAGS: TrendingItem[] = [
  { id: 'tag-01', title: '#SunsetMood',   count: '24k', description: 'Vivid sunset photography.' },
  { id: 'tag-02', title: '#CreativeFlow', count: '15k', description: 'Art and motion inspiration.' },
  { id: 'tag-03', title: '#DailyStyle',   count: '12k', description: 'Outfit and street scenes.' },
  { id: 'tag-04', title: '#CityVibes',    count: '9k',  description: 'Urban photography.' },
];

interface SearchState {
  results:  SearchResult[];
  tags:     TrendingItem[];
  loading:  boolean;
}

const initialState: SearchState = {
  results: [],
  tags:    [],
  loading: false,
};

// Called on mount to load default suggestions (empty query = all results)
export const fetchSearchData = createAsyncThunk('search/fetchSearchData', async () => {
  try {
    const res = await searchService.search('');
    const data = (res.data as any)?.data;
    return {
      results: (data?.users     ?? FALLBACK_USERS) as SearchResult[],
      tags:    (data?.hashtags  ?? FALLBACK_TAGS)  as TrendingItem[],
    };
  } catch {
    return { results: FALLBACK_USERS, tags: FALLBACK_TAGS };
  }
});

// Called on every keystroke in the search bar
export const searchQuery = createAsyncThunk(
  'search/searchQuery',
  async (q: string) => {
    try {
      const res = await searchService.search(q);
      const data = (res.data as any)?.data;
      return {
        results: (data?.users    ?? []) as SearchResult[],
        tags:    (data?.hashtags ?? []) as TrendingItem[],
      };
    } catch {
      return { results: [] as SearchResult[], tags: [] as TrendingItem[] };
    }
  }
);

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchSearchData.pending,   (state) => { state.loading = true; })
      .addCase(fetchSearchData.fulfilled, (state, a) => {
        state.loading = false;
        state.results = a.payload.results;
        state.tags    = a.payload.tags;
      })
      .addCase(fetchSearchData.rejected,  (state) => { state.loading = false; })

      .addCase(searchQuery.pending,   (state) => { state.loading = true; })
      .addCase(searchQuery.fulfilled, (state, a) => {
        state.loading = false;
        state.results = a.payload.results;
        state.tags    = a.payload.tags;
      })
      .addCase(searchQuery.rejected,  (state) => { state.loading = false; });
  },
});

export default searchSlice.reducer;
