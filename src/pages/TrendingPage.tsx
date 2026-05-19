import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaRegComment, FaFire, FaClock, FaTimes, FaBookmark, FaShare } from 'react-icons/fa';
import { trendingApi } from '../api/trendingApi';
import { postApi } from '../api/postApi';
import { searchApi } from '../api/searchApi';
import { PostSkeleton } from '../components/post/PostSkeleton';
import CommentModal from '../components/post/CommentModal';
import { PostItem } from '../types/post';
import { TrendingItem } from '../types/user';
import { Routes as R } from '../constants/routes';

type SortMode = 'popular' | 'recent';

const SORT_OPTIONS: { mode: SortMode; label: string; icon: React.ReactNode }[] = [
  { mode: 'popular', label: 'Top',    icon: <FaFire /> },
  { mode: 'recent',  label: 'Recent', icon: <FaClock /> },
];

const FALLBACK_POSTS: PostItem[] = [
  {
    id: 'post-01',
    author: { id: 'u1', name: 'Alex Rivera', username: 'alex_rivera', avatar: 'https://i.pravatar.cc/150?img=11' },
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1000&q=80',
    caption: 'Sunrise street views and summer moods. #citylife',
    hashtags: ['citylife'], likes: 1254, comments: 38,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    isSaved: false, isLiked: false, privacy: 'public',
  },
  {
    id: 'post-02',
    author: { id: 'u2', name: 'Priya Sharma', username: 'priya.sharma', avatar: 'https://i.pravatar.cc/150?img=47' },
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=80',
    caption: 'Creative moments under soft lighting. ✨ #photography',
    hashtags: ['photography'], likes: 892, comments: 19,
    createdAt: new Date(Date.now() - 18000000).toISOString(),
    isSaved: true, isLiked: false, privacy: 'public',
  },
  {
    id: 'post-03',
    author: { id: 'u3', name: 'Marcus Chen', username: 'marcus_chen', avatar: 'https://i.pravatar.cc/150?img=52' },
    image: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=1000&q=80',
    caption: 'Golden hour never disappoints. 🌅 #travel',
    hashtags: ['travel'], likes: 2100, comments: 74,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    isSaved: false, isLiked: false, privacy: 'public',
  },
];

const FALLBACK_TAGS: TrendingItem[] = [
  { id: 'tag-01', title: '#SunsetMood',   count: '24k', description: 'Vivid sunset photography.' },
  { id: 'tag-02', title: '#CreativeFlow', count: '15k', description: 'Art and motion inspiration.' },
  { id: 'tag-03', title: '#DailyStyle',   count: '12k', description: 'Outfit and street scenes.' },
];

const HASHTAG_COVERS = [
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=400&q=80',
];

function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60)    return `${Math.round(diff / 60)}m`;
  if (diff < 3600)  return `${Math.round(diff / 3600)}h`;
  return `${Math.round(diff / 86400)}d`;
}

const TrendingPage: React.FC = () => {
  const navigate = useNavigate();

  const [trending, setTrending] = useState<PostItem[]>([]);
  const [tags,     setTags]     = useState<TrendingItem[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [sort,     setSort]     = useState<SortMode>('popular');

  const [selected,          setSelected]          = useState<PostItem | null>(null);
  const [liked,             setLiked]             = useState(false);
  const [modalComments,     setModalComments]     = useState(false);
  const [modalCommentCount, setModalCommentCount] = useState(0);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      trendingApi.getTrendingPosts()
        .then((r) => (r.data as any)?.data ?? FALLBACK_POSTS)
        .catch(() => FALLBACK_POSTS),
      searchApi.searchAll('')
        .then((r) => (r.data as any)?.data?.hashtags ?? FALLBACK_TAGS)
        .catch(() => FALLBACK_TAGS),
    ]).then(([posts, hashtags]) => {
      setTrending(posts as PostItem[]);
      setTags(hashtags as TrendingItem[]);
    }).finally(() => setLoading(false));
  }, []);

  const sortedPosts = useMemo(() => {
    const clone = [...trending];
    if (sort === 'popular') return clone.sort((a, b) => b.likes - a.likes);
    return clone.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [trending, sort]);

  const sortedTags = useMemo(() => {
    if (sort !== 'popular') return [...tags];
    return [...tags].sort((a, b) => {
      const parse = (c: string) => {
        if (!c) return 0;
        return parseFloat(c) * (c.toLowerCase().endsWith('k') ? 1000 : c.toLowerCase().endsWith('m') ? 1_000_000 : 1);
      };
      return parse(b.count) - parse(a.count);
    });
  }, [tags, sort]);

  const handleLikeSelected = () => {
    if (!selected) return;
    const next = !liked;
    setLiked(next);
    (next ? postApi.likePost(selected.id) : postApi.unlikePost(selected.id)).catch(() => setLiked(!next));
  };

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

      {/* Explore grid */}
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

      {/* Post detail modal */}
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

            <img
              src={selected.image}
              alt=""
              style={{ width: '55%', objectFit: 'cover', flexShrink: 0, display: 'block' }}
            />

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '20px 20px 16px' }}>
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

              {selected.caption && (
                <p style={{ fontSize: '0.875rem', lineHeight: 1.5, marginBottom: 16, color: 'var(--ig-text)' }}>
                  {selected.caption}
                </p>
              )}

              <div style={{ flex: 1 }} />

              <div style={{ borderTop: '1px solid var(--ig-border)', paddingTop: 14 }}>
                <div style={{ display: 'flex', gap: 16, marginBottom: 8 }}>
                  <button
                    type="button"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: '1.4rem', color: liked ? '#ed4956' : 'var(--ig-text)' }}
                    onClick={handleLikeSelected}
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
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontSize: '0.78rem', color: 'var(--ig-text-2)' }}
                >
                  View all {modalCommentCount} comments
                </button>
              </div>
            </div>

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

      {/* Trending hashtags */}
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
