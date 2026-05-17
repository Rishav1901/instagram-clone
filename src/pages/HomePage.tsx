import React, { useEffect } from 'react';
import { FaPlus } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { fetchFeed, openCreatePost, closeCreatePost } from '../features/posts/postsSlice';
import { followUser, unfollowUser } from '../features/follow/followSlice';
import { fetchSearchData } from '../features/search/searchSlice';
import { PostCard } from '../components/post/PostCard';
import { PostSkeleton } from '../components/post/PostSkeleton';
import CreatePostModal from '../components/post/CreatePostModal';
import { Routes as R } from '../constants/routes';

const FOOTER_LINKS = ['About','Help','Press','API','Jobs','Privacy','Terms','Locations','Language'];

const HomePage: React.FC = () => {
  const dispatch                   = useAppDispatch();
  const navigate                   = useNavigate();
  const { feed, loading, createPostOpen } = useAppSelector((s) => s.posts);
  const { user }                   = useAppSelector((s) => s.auth);
  const { results: suggestedUsers } = useAppSelector((s) => s.search);

  useEffect(() => {
    dispatch(fetchFeed());
    dispatch(fetchSearchData());
  }, [dispatch]);

  // Show up to 5 suggestions; exclude the current user
  const suggestions = suggestedUsers
    .filter((u) => u.id !== user?.id)
    .slice(0, 5);

  return (
    <>
      <div className="ig-feed-layout">

        {/* ── FEED COLUMN ── */}
        <main className="ig-feed-col">
          {loading ? (
            <><PostSkeleton /><PostSkeleton /><PostSkeleton /></>
          ) : feed.length ? (
            feed.map((post) => (
              <PostCard key={post.id} post={post} currentUserId={user?.id} />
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

          {/* Current user row */}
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

          {/* Suggestions header */}
          <div className="ig-suggestions-hdr">
            <span className="ig-suggestions-label">Suggested for you</span>
            <button
              className="ig-see-all-btn"
              type="button"
              onClick={() => navigate(R.search)}
            >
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

          {/* Footer links */}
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
        onClick={() => dispatch(openCreatePost())}
        aria-label="Create post"
      >
        <FaPlus />
      </button>

      <CreatePostModal
        show={createPostOpen}
        onClose={() => dispatch(closeCreatePost())}
      />
    </>
  );
};

interface SuggestionRowProps {
  id: string;
  avatar: string;
  name: string;
  handle: string;
  sub: string;
  onProfileClick: () => void;
}

const SuggestionRow: React.FC<SuggestionRowProps> = ({ id, avatar, name, handle, sub, onProfileClick }) => {
  const dispatch = useAppDispatch();
  const [following, setFollowing] = React.useState(false);
  const [loading,   setLoading]   = React.useState(false);

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setLoading(true);
    try {
      if (following) {
        await dispatch(unfollowUser(id)).unwrap();
        setFollowing(false);
        toast.success(`Unfollowed ${handle}`);
      } else {
        await dispatch(followUser(id)).unwrap();
        setFollowing(true);
        toast.success(`Following ${handle}`);
      }
    } catch (err: any) {
      toast.error(err ?? 'Action failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ig-suggestion-row" style={{ cursor: 'pointer' }} onClick={onProfileClick}>
      <img className="ig-suggestion-av" src={avatar} alt={name} />
      <div className="ig-suggestion-info">
        <p className="ig-suggestion-name">{handle}</p>
        <p className="ig-suggestion-sub">{sub}</p>
      </div>
      <button
        className={`ig-suggestion-follow${following ? ' following' : ''}`}
        type="button"
        disabled={loading}
        onClick={handleToggle}
      >
        {loading ? '…' : following ? 'Following' : 'Follow'}
      </button>
    </div>
  );
};

export default HomePage;
