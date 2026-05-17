import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaRegComment, FaFire, FaClock, FaTimes, FaBookmark, FaShare } from 'react-icons/fa';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { fetchTrending, likePost, toggleLikeOptimistic } from '../features/posts/postsSlice';
import { fetchSearchData } from '../features/search/searchSlice';
import { PostSkeleton } from '../components/post/PostSkeleton';
import CommentModal from '../components/post/CommentModal';
import { PostItem } from '../types/post';
import { Routes as R } from '../constants/routes';

type SortMode = 'popular' | 'recent';

const SORT_OPTIONS: { mode: SortMode; label: string; icon: React.ReactNode }[] = [
  { mode: 'popular', label: 'Top',    icon: <FaFire /> },
  { mode: 'recent',  label: 'Recent', icon: <FaClock /> },
];

function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60)    return `${Math.round(diff / 60)}m`;
  if (diff < 3600)  return `${Math.round(diff / 3600)}h`;
  return `${Math.round(diff / 86400)}d`;
}

const HASHTAG_COVERS = [
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=400&q=80',
];

const TrendingPage: React.FC = () => {
  const dispatch              = useAppDispatch();
  const navigate              = useNavigate();
  const { trending, loading } = useAppSelector((s) => s.posts);
  const { tags }              = useAppSelector((s) => s.search);

  const [sort, setSort]               = useState<SortMode>('popular');
  const [selected, setSelected]       = useState<PostItem | null>(null);
  const [liked,    setLiked]          = useState(false);
  const [modalComments, setModalComments] = useState(false);
  const [modalCommentCount, setModalCommentCount] = useState(0);

  useEffect(() => {
    dispatch(fetchTrending());
    dispatch(fetchSearchData());
  }, [dispatch]);

  const sortedPosts = useMemo(() => {
    const clone = [...trending];
    if (sort === 'popular') return clone.sort((a, b) => b.likes - a.likes);
    return clone.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [trending, sort]);

  const sortedTags = useMemo(() => {
    if (sort !== 'popular') return [...tags];
    return [...tags].sort((a, b) => {
      const parse = (c: string) => parseFloat(c) * (c.toLowerCase().endsWith('k') ? 1000 : c.toLowerCase().endsWith('m') ? 1_000_000 : 1);
      return parse(b.count) - parse(a.count);
    });
  }, [tags, sort]);

  return (
    <div style={{ maxWidth: 935, margin: '0 auto', padding: '20px' }}>

      {/* Header + sort bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <h4 style={{ fontWeight: 600, margin: 0 }}>Explore</h4>
        <div style={{ display: 'flex', gap: 8 }}>
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.mode}
              type="button"
              onClick={() => setSort(opt.mode)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '6px 16px', borderRadius: 20,
                border: '1px solid var(--ig-border)',
                background: sort === opt.mode ? 'var(--ig-accent)' : 'var(--ig-surface-2)',
                color: sort === opt.mode ? '#fff' : 'var(--ig-text)',
                fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer',
                transition: 'background 0.15s, color 0.15s',
              }}
            >
              {opt.icon} {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Explore grid — sourced from TrendingPosts Microservice */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 40 }}>
          <PostSkeleton /><PostSkeleton />
        </div>
      ) : (
        <div className="ig-explore-grid" style={{ marginBottom: 40 }}>
          {sortedPosts.map((post, idx) => (
            <div
              key={post.id}
              className={`ig-explore-item${idx % 7 === 0 ? ' tall' : ''}`}
              onClick={() => { setSelected(post); setLiked(post.isLiked ?? false); setModalCommentCount(post.comments); }}
              style={{ cursor: 'pointer' }}
            >
              <img src={post.image} alt="" loading="lazy" />
              <div className="ig-explore-overlay">
                <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <FaHeart /> {post.likes.toLocaleString()}
                </span>
                <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <FaRegComment /> {post.comments}
                </span>
                {sort === 'recent' && (
                  <span style={{ color: '#fff', fontSize: '0.78rem', opacity: 0.85 }}>
                    {timeAgo(post.createdAt)}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Post detail modal (US 08) */}
      {selected && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            background: 'rgba(0,0,0,0.85)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          onClick={() => setSelected(null)}
        >
          <div
            style={{
              background: 'var(--ig-surface)',
              borderRadius: 12,
              display: 'flex',
              maxWidth: 900,
              width: '95vw',
              maxHeight: '90vh',
              overflow: 'hidden',
              position: 'relative',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close */}
            <button
              type="button"
              onClick={() => setSelected(null)}
              style={{
                position: 'absolute', top: 12, right: 12, zIndex: 2,
                background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%',
                width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', cursor: 'pointer', fontSize: '1rem',
              }}
            >
              <FaTimes />
            </button>

            {/* Image */}
            <img
              src={selected.image}
              alt=""
              style={{ width: '55%', objectFit: 'cover', flexShrink: 0, display: 'block' }}
            />

            {/* Right panel */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '20px 20px 16px' }}>
              {/* Author row — clickable */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <button type="button"
                  onClick={() => { setSelected(null); navigate(`${R.profile}?u=${selected.author?.username}`); }}
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                >
                  <img
                    src={selected.author?.avatar || `https://i.pravatar.cc/40?u=${selected.author?.username}`}
                    alt=""
                    style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', display: 'block' }}
                  />
                </button>
                <button type="button"
                  onClick={() => { setSelected(null); navigate(`${R.profile}?u=${selected.author?.username}`); }}
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontWeight: 700, fontSize: '0.875rem', color: 'var(--ig-text)' }}
                >
                  {selected.author?.username || 'user'}
                </button>
                <span style={{ color: 'var(--ig-text-2)', fontSize: '0.75rem', marginLeft: 'auto' }}>
                  {timeAgo(selected.createdAt)}
                </span>
              </div>

              {/* Caption */}
              {selected.caption && (
                <p style={{ fontSize: '0.875rem', lineHeight: 1.5, marginBottom: 16, color: 'var(--ig-text)' }}>
                  {selected.caption}
                </p>
              )}

              {/* Spacer */}
              <div style={{ flex: 1 }} />

              {/* Action bar */}
              <div style={{ borderTop: '1px solid var(--ig-border)', paddingTop: 14 }}>
                <div style={{ display: 'flex', gap: 16, marginBottom: 8 }}>
                  <button
                    type="button"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: '1.4rem',
                      color: liked ? '#ed4956' : 'var(--ig-text)' }}
                    onClick={() => {
                      const next = !liked;
                      setLiked(next);
                      dispatch(toggleLikeOptimistic({ postId: selected.id, liked: next }));
                      dispatch(likePost({ postId: selected.id, liked: next }));
                    }}
                  >
                    {liked ? <FaHeart style={{ color: '#ed4956' }} /> : <FaRegHeart />}
                  </button>
                  <button type="button"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'var(--ig-text)', fontSize: '1.3rem' }}
                    onClick={() => setModalComments(true)}
                  >
                    <FaRegComment />
                  </button>
                  <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'var(--ig-text)', fontSize: '1.2rem' }}>
                    <FaShare />
                  </button>
                  <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'var(--ig-text)', fontSize: '1.2rem', marginLeft: 'auto' }}>
                    <FaBookmark />
                  </button>
                </div>
                <p style={{ fontWeight: 700, fontSize: '0.875rem', margin: '0 0 4px' }}>
                  {(selected.likes + (liked && !selected.isLiked ? 1 : !liked && selected.isLiked ? -1 : 0)).toLocaleString()} likes
                </p>
                <button type="button"
                  onClick={() => setModalComments(true)}
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer',
                    fontSize: '0.78rem', color: 'var(--ig-text-2)' }}
                >
                  View all {modalCommentCount} comments
                </button>
              </div>
            </div>

            {/* Comment modal for trending post */}
            {modalComments && (
              <CommentModal
                post={selected}
                onClose={() => setModalComments(false)}
                onCommentAdded={() => setModalCommentCount((c) => c + 1)}
              />
            )}
          </div>
        </div>
      )}

      {/* Trending hashtag cards — sourced from Search Microservice */}
      {sortedTags.length > 0 && (
        <>
          <h5 style={{ fontWeight: 600, marginBottom: 16 }}>Trending hashtags</h5>
          <div className="row gy-3 gx-3">
            {sortedTags.map((tag, idx) => (
              <div key={tag.id} className="col-md-4">
                <div className="ig-hashtag-card">
                  <img
                    className="ig-hashtag-cover"
                    src={HASHTAG_COVERS[idx % HASHTAG_COVERS.length]}
                    alt={tag.title}
                  />
                  <div className="ig-hashtag-info">
                    <p className="ig-hashtag-name mb-1">{tag.title}</p>
                    <p className="ig-hashtag-count mb-0">{tag.count} posts</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default TrendingPage;
