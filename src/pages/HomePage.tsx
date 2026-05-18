import React, { useCallback, useEffect, useState } from 'react';
import { FaPlus } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { postApi } from '../api/postApi';
import { searchApi } from '../api/searchApi';
import { PostCard } from '../components/post/PostCard';
import { PostSkeleton } from '../components/post/PostSkeleton';
import CreatePostModal from '../components/post/CreatePostModal';
import FollowButton from '../components/user/FollowButton';
import { PostItem } from '../types/post';
import { SearchResult } from '../types/user';
import { Routes as R } from '../constants/routes';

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

const FALLBACK_SUGGESTIONS: SearchResult[] = [
  { id: 'u1', name: 'Alex Rivera',  username: 'alex_rivera',  avatar: 'https://i.pravatar.cc/150?img=11', bio: '' },
  { id: 'u2', name: 'Priya Sharma', username: 'priya.sharma', avatar: 'https://i.pravatar.cc/150?img=47', bio: '' },
  { id: 'u3', name: 'Marcus Chen',  username: 'marcus_chen',  avatar: 'https://i.pravatar.cc/150?img=52', bio: '' },
];

const FOOTER_LINKS = ['About','Help','Press','API','Jobs','Privacy','Terms','Locations','Language'];

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, createPostOpen, openCreatePost, closeCreatePost } = useAuth();

  const [feed,        setFeed]        = useState<PostItem[]>([]);
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [loading,     setLoading]     = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      postApi.fetchFeed()
        .then((r) => (r.data as any)?.data ?? FALLBACK_POSTS)
        .catch(() => FALLBACK_POSTS),
      searchApi.searchAll('')
        .then((r) => (r.data as any)?.data?.users ?? FALLBACK_SUGGESTIONS)
        .catch(() => FALLBACK_SUGGESTIONS),
    ]).then(([posts, users]) => {
      setFeed(posts as PostItem[]);
      setSuggestions((users as SearchResult[]).filter((u) => u.id !== user?.id).slice(0, 5));
    }).finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePostCreated = useCallback((post: PostItem) => {
    setFeed((prev) => [post, ...prev]);
  }, []);

  const handlePostDeleted = useCallback((postId: string) => {
    setFeed((prev) => prev.filter((p) => p.id !== postId));
  }, []);

  return (
    <>
      <div className="ig-feed-layout">

        {/* ── FEED COLUMN ── */}
        <main className="ig-feed-col">
          {loading ? (
            <><PostSkeleton /><PostSkeleton /><PostSkeleton /></>
          ) : feed.length ? (
            feed.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUserId={user?.id}
                onDelete={handlePostDeleted}
              />
            ))
          ) : (
            <div className="ig-empty-feed">
              <p className="ig-empty-title">Your feed is empty</p>
              <p className="ig-empty-desc">Follow people to see their photos and videos here.</p>
            </div>
          )}
        </main>

        {/* ── SUGGESTIONS SIDEBAR (desktop only) ── */}
        <aside className="ig-feed-sidebar">

          {user && (
            <div className="ig-sidebar-me">
              <img
                className="ig-sidebar-me-avatar"
                src={user.avatar || `https://i.pravatar.cc/150?img=1`}
                alt={user.name}
              />
              <div className="ig-sidebar-me-info">
                <p className="ig-sidebar-me-username">{user.username}</p>
                <p className="ig-sidebar-me-name">{user.name}</p>
              </div>
            </div>
          )}

          <div className="ig-suggestions-hdr">
            <span className="ig-suggestions-label">Suggested for you</span>
            <button className="ig-see-all-btn" type="button" onClick={() => navigate(R.search)}>
              See all
            </button>
          </div>

          {suggestions.map((s) => (
            <SuggestionRow
              key={s.id}
              id={s.id}
              avatar={s.avatar}
              name={s.name}
              handle={s.username}
              sub="Suggested for you"
              onProfileClick={() => navigate(`${R.profile}?u=${s.username}`)}
            />
          ))}

          <footer className="ig-sidebar-footer">
            {FOOTER_LINKS.map((l) => <a key={l} href="#x">{l}</a>)}
            <p>© {new Date().getFullYear()} Instagram from Meta</p>
          </footer>
        </aside>
      </div>

      {/* Floating create post button — mobile only */}
      <button
        className="ig-fab"
        type="button"
        onClick={openCreatePost}
        aria-label="Create post"
      >
        <FaPlus />
      </button>

      <CreatePostModal
        show={createPostOpen}
        onClose={closeCreatePost}
        onCreated={handlePostCreated}
      />
    </>
  );
};

// ── Suggestion row ────────────────────────────────────────────────────────────

interface SuggestionRowProps {
  id: string;
  avatar: string;
  name: string;
  handle: string;
  sub: string;
  onProfileClick: () => void;
}

const SuggestionRow: React.FC<SuggestionRowProps> = ({ id, avatar, name, handle, sub, onProfileClick }) => (
  <div className="ig-suggestion-row" style={{ cursor: 'pointer' }} onClick={onProfileClick}>
    <img className="ig-suggestion-av" src={avatar} alt={name} />
    <div className="ig-suggestion-info">
      <p className="ig-suggestion-name">{handle}</p>
      <p className="ig-suggestion-sub">{sub}</p>
    </div>
    <FollowButton userId={id} username={handle} variant="text" />
  </div>
);

export default HomePage;
