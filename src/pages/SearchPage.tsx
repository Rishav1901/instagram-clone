import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FaSearch, FaTimes, FaHashtag } from 'react-icons/fa';
import { searchApi } from '../api/searchApi';
import FollowButton from '../components/user/FollowButton';
import { SearchResult, TrendingItem } from '../types/user';
import { Routes as R } from '../constants/routes';

const RECENTS_KEY = 'instagram_searches';
const MAX_RECENTS = 10;
const DEBOUNCE_MS = 350;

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

function loadRecents(): string[] {
  try { return JSON.parse(localStorage.getItem(RECENTS_KEY) || '[]'); }
  catch { return []; }
}
function saveRecents(items: string[]): void {
  try { localStorage.setItem(RECENTS_KEY, JSON.stringify(items)); } catch { /* quota */ }
}
function fmtCount(n?: number): string {
  if (!n) return '';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

const SearchPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [query,    setQuery]    = useState(() => searchParams.get('q') ?? '');
  const [results,  setResults]  = useState<SearchResult[]>([]);
  const [tags,     setTags]     = useState<TrendingItem[]>([]);
  const [loading,  setLoading]  = useState(false);
  const [recents,  setRecents]  = useState<string[]>(loadRecents);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runSearch = useCallback(async (q: string) => {
    setLoading(true);
    try {
      if (!q.trim()) {
        const r = await searchApi.searchAll('');
        const d = (r.data as any)?.data;
        setResults(d?.users ?? FALLBACK_USERS);
        setTags(d?.hashtags ?? FALLBACK_TAGS);
      } else {
        const r = await searchApi.searchAll(q.trim());
        const d = (r.data as any)?.data;
        setResults(d?.users ?? []);
        setTags(d?.hashtags ?? []);
      }
    } catch {
      if (!q.trim()) { setResults(FALLBACK_USERS); setTags(FALLBACK_TAGS); }
      else           { setResults([]); setTags([]); }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initial = searchParams.get('q')?.trim() ?? '';
    runSearch(initial);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { saveRecents(recents); }, [recents]);

  const handleQueryChange = useCallback((q: string) => {
    setQuery(q);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runSearch(q), DEBOUNCE_MS);
  }, [runSearch]);

  const recordSearch = (term: string) => {
    if (!term.trim()) return;
    setRecents((prev) => [term.trim(), ...prev.filter((t) => t !== term.trim())].slice(0, MAX_RECENTS));
  };

  const clearQuery    = () => handleQueryChange('');
  const removeRecent  = (t: string) => setRecents((p) => p.filter((x) => x !== t));
  const clearRecents  = () => setRecents([]);

  const hasUsers  = results.length > 0;
  const hasTags   = tags.length > 0;
  const noResults = query && !loading && !hasUsers && !hasTags;

  return (
    <div className="ig-sp-page">

      {/* ── Search input ── */}
      <div className="ig-sp-bar">
        <FaSearch className="ig-sp-icon" />
        <input
          className="ig-sp-input"
          placeholder="Search"
          value={query}
          autoFocus
          onChange={(e) => handleQueryChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && query.trim()) {
              recordSearch(query.trim());
              if (debounceRef.current) clearTimeout(debounceRef.current);
              runSearch(query.trim());
            }
          }}
        />
        {query && (
          <button className="ig-sp-clear" type="button" onClick={clearQuery} aria-label="Clear">
            <FaTimes />
          </button>
        )}
      </div>

      {loading && <div className="ig-sp-state">Searching…</div>}

      {noResults && (
        <div className="ig-sp-state" style={{ color: 'var(--ig-text-2)' }}>
          No results for &ldquo;{query}&rdquo;
        </div>
      )}

      {/* ── WITH QUERY: results ── */}
      {!loading && query && (hasUsers || hasTags) && (
        <div className="ig-sp-list">
          {hasUsers && results.map((u) => (
            <div
              key={u.id}
              className="ig-sp-row"
              onClick={() => { recordSearch(query || u.username); navigate(`${R.profile}?u=${u.username}`); }}
            >
              <img src={u.avatar} alt={u.username} className="ig-sp-av" />
              <div className="ig-sp-info">
                <p className="ig-sp-username">{u.username}</p>
                <p className="ig-sp-sub">
                  {u.name}
                  {u.followersCount ? ` · ${fmtCount(u.followersCount)} followers` : ''}
                </p>
              </div>
              <FollowButton userId={u.id} username={u.username} variant="pill" />
            </div>
          ))}

          {hasTags && tags.map((tag) => (
            <div
              key={tag.id}
              className="ig-sp-row"
              onClick={() => { recordSearch(tag.title); handleQueryChange(tag.title); }}
            >
              <div className="ig-sp-hash-icon"><FaHashtag /></div>
              <div className="ig-sp-info">
                <p className="ig-sp-username">{tag.title}</p>
                <p className="ig-sp-sub">{tag.count} posts{tag.description ? ` · ${tag.description}` : ''}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── NO QUERY: recent + discover ── */}
      {!query && !loading && (
        <>
          {recents.length > 0 && (
            <div className="ig-sp-section">
              <div className="ig-sp-section-hdr">
                <span className="ig-sp-section-title">Recent</span>
                <button type="button" className="ig-sp-clear-all" onClick={clearRecents}>Clear all</button>
              </div>
              {recents.map((term) => (
                <div
                  key={term}
                  className="ig-sp-row"
                  onClick={() => { recordSearch(term); handleQueryChange(term); }}
                >
                  <div className="ig-sp-recent-icon"><FaSearch /></div>
                  <div className="ig-sp-info">
                    <p className="ig-sp-username">{term}</p>
                  </div>
                  <button
                    type="button"
                    className="ig-sp-remove"
                    onClick={(e) => { e.stopPropagation(); removeRecent(term); }}
                    aria-label="Remove"
                  >
                    <FaTimes />
                  </button>
                </div>
              ))}
            </div>
          )}

          {results.length > 0 && (
            <div className="ig-sp-section">
              <div className="ig-sp-section-hdr">
                <span className="ig-sp-section-title">Suggested</span>
              </div>
              {results.slice(0, 6).map((u) => (
                <div
                  key={u.id}
                  className="ig-sp-row"
                  onClick={() => navigate(`${R.profile}?u=${u.username}`)}
                >
                  <img src={u.avatar} alt={u.username} className="ig-sp-av" />
                  <div className="ig-sp-info">
                    <p className="ig-sp-username">{u.username}</p>
                    <p className="ig-sp-sub">
                      {u.name}
                      {u.followersCount ? ` · ${fmtCount(u.followersCount)} followers` : ''}
                    </p>
                  </div>
                  <FollowButton userId={u.id} username={u.username} variant="pill" />
                </div>
              ))}
            </div>
          )}

          {tags.length > 0 && (
            <div className="ig-sp-section">
              <div className="ig-sp-section-hdr">
                <span className="ig-sp-section-title">Trending</span>
              </div>
              {tags.map((tag) => (
                <div
                  key={tag.id}
                  className="ig-sp-row"
                  onClick={() => { recordSearch(tag.title); handleQueryChange(tag.title); }}
                >
                  <div className="ig-sp-hash-icon"><FaHashtag /></div>
                  <div className="ig-sp-info">
                    <p className="ig-sp-username">{tag.title}</p>
                    <p className="ig-sp-sub">{tag.count} posts</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SearchPage;
