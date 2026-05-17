import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaHeart, FaRegHeart, FaRegComment, FaShare,
  FaBookmark, FaRegBookmark, FaEllipsisH, FaTrashAlt,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { PostItem } from '../../types/post';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { deletePost, likePost, toggleLikeOptimistic } from '../../features/posts/postsSlice';
import { postService } from '../../services/postService';
import { Routes as R } from '../../constants/routes';
import CommentModal from './CommentModal';

function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (isNaN(diff) || diff < 0)  return iso;
  if (diff < 60)                return 'just now';
  if (diff < 3600)              return `${Math.floor(diff / 60)}m`;
  if (diff < 86400)             return `${Math.floor(diff / 3600)}h`;
  if (diff < 604800)            return `${Math.floor(diff / 86400)}d`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

interface PostCardProps {
  post:           PostItem;
  currentUserId?: string;
}

export const PostCard: React.FC<PostCardProps> = ({ post, currentUserId }) => {
  const dispatch  = useAppDispatch();
  const navigate  = useNavigate();

  // Like — no disabled state so button always responds instantly
  const [liked,      setLiked]      = useState(post.isLiked ?? false);
  const [likeCount,  setLikeCount]  = useState(post.likes);
  const [heartAnim,  setHeartAnim]  = useState(false);

  // Save
  const [saved,   setSaved]   = useState(post.isSaved ?? false);
  const [saving,  setSaving]  = useState(false);

  // Comment modal
  const [commentCount, setCommentCount] = useState(post.comments);
  const [showComments, setShowComments] = useState(false);

  // Menu / delete
  const [showMenu,   setShowMenu]   = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [deleting,   setDeleting]   = useState(false);

  const isOwner = Boolean(currentUserId && currentUserId === post.author.id);
  const goProfile = () => navigate(`${R.profile}?u=${post.author.username}`);

  /* ── Like (optimistic, no API-gated disabled) ── */
  const handleLike = () => {
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikeCount((c) => c + (nextLiked ? 1 : -1));
    if (nextLiked) { setHeartAnim(true); setTimeout(() => setHeartAnim(false), 400); }
    dispatch(toggleLikeOptimistic({ postId: post.id, liked: nextLiked }));
    // Fire API in background — roll back only on failure
    dispatch(likePost({ postId: post.id, liked: nextLiked }))
      .unwrap()
      .catch(() => {
        setLiked(!nextLiked);
        setLikeCount((c) => c + (nextLiked ? -1 : 1));
        toast.error('Could not update like.');
      });
  };

  /* ── Save ── */
  const handleSave = async () => {
    if (saving) return;
    const nextSaved = !saved;
    setSaved(nextSaved);
    setSaving(true);
    try {
      nextSaved ? await postService.savePost(post.id) : await postService.unsavePost(post.id);
    } catch {
      setSaved(!nextSaved);
      toast.error('Could not update saved.');
    } finally {
      setSaving(false);
    }
  };

  /* ── Delete ── */
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await dispatch(deletePost(post.id)).unwrap();
      toast.success('Post deleted.');
    } catch {
      toast.error('Could not delete post.');
      setDeleting(false);
      setConfirmDel(false);
    }
  };

  return (
    <article className="ig-post">

      {/* ── Header ── */}
      <header className="ig-post-header">
        <button type="button" onClick={goProfile}
          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
        >
          <img className="ig-post-avatar" src={post.author.avatar} alt={post.author.name}
            style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover' }}
          />
        </button>

        <div className="ig-post-user-info">
          <button type="button" onClick={goProfile}
            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left' }}
          >
            <p className="ig-post-username mb-0">{post.author.username}</p>
          </button>
          <p className="ig-post-location mb-0">
            {post.privacy === 'private' ? '🔒 Only me'
              : post.privacy === 'followers' ? '👥 Followers'
              : '🌐 Public'}
          </p>
        </div>

        {/* Three-dot menu */}
        <div style={{ position: 'relative', marginLeft: 'auto' }}>
          <button className="ig-post-more-btn" type="button"
            onClick={() => setShowMenu((v) => !v)} aria-label="More options"
          >
            <FaEllipsisH />
          </button>

          {showMenu && (
            <div style={{
              position: 'absolute', right: 0, top: '100%', zIndex: 100,
              background: 'var(--ig-surface)', border: '1px solid var(--ig-border)',
              borderRadius: 10, boxShadow: 'var(--ig-shadow-lg)',
              minWidth: 160, overflow: 'hidden',
            }}>
              {isOwner && (
                <button type="button"
                  onClick={() => { setShowMenu(false); setConfirmDel(true); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                    padding: '12px 16px', background: 'none', border: 'none',
                    color: 'var(--ig-danger)', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer',
                  }}
                >
                  <FaTrashAlt /> Delete post
                </button>
              )}
              <button type="button"
                onClick={() => { toast.info('Post reported.'); setShowMenu(false); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                  padding: '12px 16px', background: 'none', border: 'none',
                  color: 'var(--ig-text)', fontSize: '0.875rem', cursor: 'pointer',
                }}
              >
                Report
              </button>
              <button type="button" onClick={() => setShowMenu(false)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                  padding: '12px 16px', background: 'none', border: 'none',
                  borderTop: '1px solid var(--ig-border)',
                  color: 'var(--ig-text)', fontSize: '0.875rem', cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ── Image ── */}
      <div style={{ position: 'relative' }}>
        <img className="ig-post-img" src={post.image} alt={post.caption} loading="lazy" />
        {heartAnim && (
          <div className="ig-heart-burst" aria-hidden="true"><FaHeart /></div>
        )}
      </div>

      {/* ── Actions ── */}
      <div className="ig-post-actions">
        <button
          className={`ig-action-btn${liked ? ' liked' : ''}${heartAnim ? ' popping' : ''}`}
          onClick={handleLike}
          type="button"
          aria-label={liked ? 'Unlike' : 'Like'}
        >
          {liked ? <FaHeart /> : <FaRegHeart />}
        </button>

        <button className="ig-action-btn" type="button"
          aria-label="Comments" onClick={() => setShowComments(true)}
        >
          <FaRegComment />
        </button>

        <button className="ig-action-btn" type="button" aria-label="Share"
          onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.info('Link copied!'); }}
        >
          <FaShare />
        </button>

        <span className="ig-action-spacer" />

        <button
          className={`ig-action-btn${saved ? ' saved' : ''}`}
          onClick={handleSave} type="button"
          disabled={saving} aria-label={saved ? 'Unsave' : 'Save'}
        >
          {saved ? <FaBookmark style={{ color: 'var(--ig-text)' }} /> : <FaRegBookmark />}
        </button>
      </div>

      {/* ── Likes ── */}
      <p className="ig-post-likes">{likeCount.toLocaleString()} likes</p>

      {/* ── Caption ── */}
      <p className="ig-post-caption mb-0">
        <button type="button" onClick={goProfile}
          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
        >
          <span className="ig-caption-user">{post.author.username}</span>
        </button>
        {' '}{post.caption}
      </p>

      {/* ── Hashtags ── */}
      {post.hashtags?.length ? (
        <p style={{ padding: '2px 16px 4px', fontSize: '0.875rem' }}>
          {post.hashtags.map((h) => (
            <span key={h} style={{ color: 'var(--ig-accent)', marginRight: 6 }}>#{h}</span>
          ))}
        </p>
      ) : null}

      {/* ── View comments ── */}
      <button
        className="ig-post-view-cmts"
        type="button"
        onClick={() => setShowComments(true)}
      >
        {commentCount > 0
          ? `View all ${commentCount} comments`
          : 'Add the first comment'}
      </button>

      {/* ── Timestamp ── */}
      <time className="ig-post-timestamp">{timeAgo(post.createdAt)}</time>

      {/* ── Comment modal ── */}
      {showComments && (
        <CommentModal
          post={post}
          onClose={() => setShowComments(false)}
          onCommentAdded={() => setCommentCount((c) => c + 1)}
        />
      )}

      {/* ── Delete confirmation ── */}
      {confirmDel && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(0,0,0,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            background: 'var(--ig-surface)', border: '1px solid var(--ig-border)',
            borderRadius: 12, width: 260, textAlign: 'center', overflow: 'hidden',
          }}>
            <div style={{ padding: '20px 20px 14px' }}>
              <p style={{ fontWeight: 700, marginBottom: 6 }}>Delete post?</p>
              <p style={{ color: 'var(--ig-text-2)', fontSize: '0.875rem', margin: 0 }}>
                This is permanent and cannot be undone.
              </p>
            </div>
            <button type="button" onClick={handleDelete} disabled={deleting}
              style={{
                width: '100%', padding: '14px', background: 'none', border: 'none',
                borderTop: '1px solid var(--ig-border)', color: 'var(--ig-danger)',
                fontWeight: 700, fontSize: '0.9rem', cursor: deleting ? 'not-allowed' : 'pointer',
              }}
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
            <button type="button" onClick={() => setConfirmDel(false)}
              style={{
                width: '100%', padding: '14px', background: 'none', border: 'none',
                borderTop: '1px solid var(--ig-border)',
                color: 'var(--ig-text)', fontSize: '0.9rem', cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </article>
  );
};
