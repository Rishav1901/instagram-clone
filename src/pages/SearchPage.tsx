import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FaSearch, FaTimes, FaHashtag } from 'react-icons/fa';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { fetchSearchData, searchQuery } from '../features/search/searchSlice';
import { followUser, unfollowUser } from '../features/follow/followSlice';
import { Routes as R } from '../constants/routes';
import { toast } from 'react-toastify';

const RECENTS_KEY = 'instagram_searches';
const MAX_RECENTS = 10;
const DEBOUNCE_MS = 350;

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
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { results, tags, loading } = useAppSelector((s) => s.search);

  const [query,    setQuery]    = useState(() => searchParams.get('q') ?? '');
  const [recents,  setRecents]  = useState<string[]>(loadRecents);
  const [followed, setFollowed] = useState<Set<string>>(new Set());

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const initial = searchParams.get('q')?.trim() ?? '';
    if (initial) dispatch(searchQuery(initial));
    else         dispatch(fetchSearchData());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { saveRecents(recents); }, [recents]);

  const handleQueryChange = useCallback((q: string) => {
    setQuery(q);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!q.trim()) { dispatch(fetchSearchData()); return; }
    debounceRef.current = setTimeout(() => dispatch(searchQuery(q.trim())), DEBOUNCE_MS);
  }, [dispatch]);

  const recordSearch = (term: string) => {
    if (!term.trim()) return;
    setRecents((prev) => [term.trim(), ...prev.filter((t) => t !== term.trim())].slice(0, MAX_RECENTS));
  };

  const clearQuery = () => handleQueryChange('');
  const removeRecent  = (t: string) => setRecents((p) => p.filter((x) => x !== t));
  const clearRecents  = () => setRecents([]);

  const handleFollow = async (userId: string, username: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const isFollowing = followed.has(userId);
    setFollowed((prev) => {
      const next = new Set(prev);
      isFollowing ? next.delete(userId) : next.add(userId);
      return next;
    });
    try {
      if (isFollowing) {
        await dispatch(unfollowUser(userId)).unwrap();
        toast.success(`Unfollowed ${username}`);
      } else {
        await dispatch(followUser(userId)).unwrap();
        toast.success(`Following ${username}`);
      }
    } catch {
      setFollowed((prev) => {
        const next = new Set(prev);
        isFollowing ? next.add(userId) : next.delete(userId);
        return next;
      });
    }
  };

  const hasUsers = results.length > 0;
  const hasTags  = tags.length > 0;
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
              dispatch(searchQuery(query.trim()));
            }
          }}
        />
        {query && (
          <button className="ig-sp-clear" type="button" onClick={clearQuery} aria-label="Clear">
            <FaTimes />
          </button>
        )}
      </div>

      {/* ── LOADING ── */}
      {loading && (
        <div className="ig-sp-state">Searching…</div>
      )}

      {/* ── NO RESULTS ── */}
      {noResults && (
        <div className="ig-sp-state" style={{ color: 'var(--ig-text-2)' }}>
          No results for &ldquo;{query}&rdquo;
        </div>
      )}

      {/* ── WITH QUERY: results ── */}
      {!loading && query && (hasUsers || hasTags) && (
        <div className="ig-sp-list">

          {/* People */}
          {hasUsers && results.map((u) => (
            <div
              key={u.id}
              className="ig-sp-row"
              onClick={() => { recordSearch(query || u.username); navigate(`${R.profile}?u=${u.username}`); }}
            >
              <img
                src={u.avatar}
                alt={u.username}
                className="ig-sp-av"
              />
              <div className="ig-sp-info">
                <p className="ig-sp-username">{u.username}</p>
                <p className="ig-sp-sub">
                  {u.name}
                  {u.followersCount ? ` · ${fmtCount(u.followersCount)} followers` : ''}
                </p>
              </div>
              <button
                type="button"
                className={`ig-sp-follow${followed.has(u.id) ? ' following' : ''}`}
                onClick={(e) => handleFollow(u.id, u.username, e)}
              >
                {followed.has(u.id) ? 'Following' : 'Follow'}
              </button>
            </div>
          ))}

          {/* Hashtags */}
          {hasTags && tags.map((tag) => (
            <div
              key={tag.id}
              className="ig-sp-row"
              onClick={() => { recordSearch(tag.title); handleQueryChange(tag.title); }}
            >
              <div className="ig-sp-hash-icon">
                <FaHashtag />
              </div>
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
          {/* Recent searches */}
          {recents.length > 0 && (
            <div className="ig-sp-section">
              <div className="ig-sp-section-hdr">
                <span className="ig-sp-section-title">Recent</span>
                <button type="button" className="ig-sp-clear-all" onClick={clearRecents}>
                  Clear all
                </button>
              </div>
              {recents.map((term) => (
                <div
                  key={term}
                  className="ig-sp-row"
                  onClick={() => { recordSearch(term); handleQueryChange(term); dispatch(searchQuery(term)); }}
                >
                  <div className="ig-sp-recent-icon">
                    <FaSearch />
                  </div>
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

          {/* Suggested people */}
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
                  <img
                    src={u.avatar}
                    alt={u.username}
                    className="ig-sp-av"
                  />
                  <div className="ig-sp-info">
                    <p className="ig-sp-username">{u.username}</p>
                    <p className="ig-sp-sub">
                      {u.name}
                      {u.followersCount ? ` · ${fmtCount(u.followersCount)} followers` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    className={`ig-sp-follow${followed.has(u.id) ? ' following' : ''}`}
                    onClick={(e) => handleFollow(u.id, u.username, e)}
                  >
                    {followed.has(u.id) ? 'Following' : 'Follow'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Trending hashtags */}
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
                  <div className="ig-sp-hash-icon">
                    <FaHashtag />
                  </div>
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
