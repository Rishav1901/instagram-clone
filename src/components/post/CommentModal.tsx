import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaTimes, FaHeart, FaRegHeart, FaRegComment,
  FaBookmark, FaRegBookmark, FaShare,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { PostItem } from '../../types/post';
import { postApi } from '../../api/postApi';
import { Routes as R } from '../../constants/routes';

interface CommentAuthor {
  id: string;
  username: string;
  avatar: string;
}

interface Comment {
  id: string;
  postId: string;
  text: string;
  createdAt: string;
  likes: number;
  author: CommentAuthor;
}

interface CommentModalProps {
  post:           PostItem;
  onClose:        () => void;
  onCommentAdded: () => void;
}

function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (isNaN(diff) || diff < 0) return '';
  if (diff < 60)    return 'just now';
  if (diff < 3600)  return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

const CommentModal: React.FC<CommentModalProps> = ({ post, onClose, onCommentAdded }) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const [commentList, setCommentList] = useState<Comment[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [text,        setText]        = useState('');
  const [submitting,  setSubmitting]  = useState(false);
  const [likedCmts,   setLikedCmts]  = useState<Set<string>>(new Set());

  // Post-level actions
  const [liked,     setLiked]     = useState(post.isLiked ?? false);
  const [likeCount, setLikeCount] = useState(post.likes);
  const [saved,     setSaved]     = useState(post.isSaved ?? false);
  const [saving,    setSaving]    = useState(false);

  useEffect(() => {
    setLoading(true);
    postApi.getComments(post.id)
      .then((res) => setCommentList((res.data as any)?.data ?? []))
      .catch(() => setCommentList([]))
      .finally(() => setLoading(false));

    setTimeout(() => inputRef.current?.focus(), 150);
  }, [post.id]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleLike = () => {
    const next = !liked;
    setLiked(next);
    setLikeCount((c) => c + (next ? 1 : -1));
    (next ? postApi.likePost(post.id) : postApi.unlikePost(post.id)).catch(() => {
      setLiked(!next);
      setLikeCount((c) => c + (next ? -1 : 1));
      toast.error('Could not update like.');
    });
  };

  const handleSave = async () => {
    if (saving) return;
    const next = !saved;
    setSaved(next);
    setSaving(true);
    try {
      next ? await postApi.savePost(post.id) : await postApi.unsavePost(post.id);
    } catch {
      setSaved(!next);
      toast.error('Could not update saved.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || submitting) return;
    setText('');
    setSubmitting(true);

    const optimistic: Comment = {
      id:        `opt-${Date.now()}`,
      postId:    post.id,
      text:      trimmed,
      createdAt: new Date().toISOString(),
      likes:     0,
      author:    { id: 'me', username: 'you', avatar: '' },
    };
    setCommentList((prev) => [...prev, optimistic]);
    onCommentAdded();

    try {
      const res = await postApi.addComment(post.id, { text: trimmed });
      const saved = (res.data as any)?.data as Comment;
      setCommentList((prev) =>
        prev.map((c) => (c.id === optimistic.id ? { ...optimistic, ...saved } : c))
      );
    } catch {
      setCommentList((prev) => prev.filter((c) => c.id !== optimistic.id));
      setText(trimmed);
      toast.error('Could not post comment.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleCommentLike = (id: string) => {
    setLikedCmts((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
    setCommentList((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, likes: c.likes + (likedCmts.has(id) ? -1 : 1) } : c
      )
    );
  };

  const goProfile = (username: string) => { onClose(); navigate(`${R.profile}?u=${username}`); };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 2000,
        background: 'rgba(0,0,0,0.80)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--ig-surface)',
          borderRadius: 12,
          display: 'flex',
          width: '100%',
          maxWidth: 900,
          maxHeight: '92vh',
          overflow: 'hidden',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Close button ── */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          style={{
            position: 'absolute', top: 10, right: 10, zIndex: 10,
            background: 'rgba(0,0,0,0.45)', border: 'none', borderRadius: '50%',
            width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', cursor: 'pointer', fontSize: '0.9rem',
          }}
        >
          <FaTimes />
        </button>

        {/* ── Left: post image ── */}
        <div style={{
          width: '55%', flexShrink: 0,
          background: '#000',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <img
            src={post.image}
            alt={post.caption}
            style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', maxHeight: '92vh' }}
          />
        </div>

        {/* ── Right: header + comments + actions ── */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          borderLeft: '1px solid var(--ig-border)',
        }}>

          {/* Author header */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '12px 16px',
            borderBottom: '1px solid var(--ig-border)',
            flexShrink: 0,
          }}>
            <img
              src={post.author.avatar || `https://i.pravatar.cc/40?u=${post.author.username}`}
              alt={post.author.username}
              style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', cursor: 'pointer', flexShrink: 0 }}
              onClick={() => goProfile(post.author.username)}
            />
            <button
              type="button"
              onClick={() => goProfile(post.author.username)}
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontWeight: 700, fontSize: '0.875rem', color: 'var(--ig-text)' }}
            >
              {post.author.username}
            </button>
          </div>

          {/* Caption + comments (scrollable) */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>

            {/* Caption row */}
            {post.caption && (
              <div style={{ display: 'flex', gap: 12, padding: '8px 16px' }}>
                <img
                  src={post.author.avatar || `https://i.pravatar.cc/40?u=${post.author.username}`}
                  alt={post.author.username}
                  style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', cursor: 'pointer', flexShrink: 0 }}
                  onClick={() => goProfile(post.author.username)}
                />
                <div style={{ flex: 1 }}>
                  <button
                    type="button"
                    onClick={() => goProfile(post.author.username)}
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem', color: 'var(--ig-text)', marginRight: 6 }}
                  >
                    {post.author.username}
                  </button>
                  <span style={{ fontSize: '0.875rem', color: 'var(--ig-text)', lineHeight: 1.4 }}>{post.caption}</span>
                  {post.hashtags && post.hashtags.length > 0 && (
                    <p style={{ margin: '4px 0 0', fontSize: '0.8rem' }}>
                      {post.hashtags.map((h) => (
                        <span key={h} style={{ color: 'var(--ig-accent)', marginRight: 4 }}>#{h}</span>
                      ))}
                    </p>
                  )}
                  <p style={{ margin: '4px 0 0', fontSize: '0.72rem', color: 'var(--ig-text-2)' }}>{timeAgo(post.createdAt)}</p>
                </div>
              </div>
            )}

            {/* Divider */}
            <div style={{ borderTop: '1px solid var(--ig-border)', margin: '4px 0' }} />

            {/* Comments */}
            {loading ? (
              <p style={{ textAlign: 'center', color: 'var(--ig-text-2)', padding: '24px 0', fontSize: '0.875rem' }}>Loading…</p>
            ) : commentList.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--ig-text-2)', padding: '24px 0', fontSize: '0.875rem' }}>No comments yet. Be the first!</p>
            ) : (
              commentList.map((c) => (
                <div key={c.id} style={{ display: 'flex', gap: 12, padding: '8px 16px', alignItems: 'flex-start' }}>
                  <img
                    src={c.author?.avatar || `https://i.pravatar.cc/32?u=${c.author?.username}`}
                    alt={c.author?.username}
                    style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', cursor: 'pointer', flexShrink: 0 }}
                    onClick={() => c.author?.username && goProfile(c.author.username)}
                  />
                  <div style={{ flex: 1 }}>
                    <button
                      type="button"
                      onClick={() => c.author?.username && goProfile(c.author.username)}
                      style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem', color: 'var(--ig-text)', marginRight: 6 }}
                    >
                      {c.author?.username}
                    </button>
                    <span style={{ fontSize: '0.875rem', color: 'var(--ig-text)', lineHeight: 1.4 }}>{c.text}</span>
                    <div style={{ display: 'flex', gap: 12, marginTop: 4, alignItems: 'center' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--ig-text-2)' }}>{timeAgo(c.createdAt)}</span>
                      {c.likes > 0 && (
                        <span style={{ fontSize: '0.72rem', color: 'var(--ig-text-2)' }}>{c.likes} likes</span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCommentLike(c.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px 0', color: likedCmts.has(c.id) ? '#ed4956' : 'var(--ig-text-2)', fontSize: '0.7rem', flexShrink: 0 }}
                    aria-label="Like comment"
                  >
                    {likedCmts.has(c.id) ? <FaHeart /> : <FaRegHeart />}
                  </button>
                </div>
              ))
            )}
          </div>

          {/* ── Action bar ── */}
          <div style={{ borderTop: '1px solid var(--ig-border)', padding: '10px 16px 4px', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 6 }}>
              <button
                type="button"
                onClick={handleLike}
                aria-label={liked ? 'Unlike' : 'Like'}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: '1.35rem', color: liked ? '#ed4956' : 'var(--ig-text)', display: 'flex', alignItems: 'center' }}
              >
                {liked ? <FaHeart style={{ color: '#ed4956' }} /> : <FaRegHeart />}
              </button>
              <button
                type="button"
                onClick={() => inputRef.current?.focus()}
                aria-label="Comment"
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: '1.25rem', color: 'var(--ig-text)', display: 'flex', alignItems: 'center' }}
              >
                <FaRegComment />
              </button>
              <button
                type="button"
                onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.info('Link copied!'); }}
                aria-label="Share"
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: '1.2rem', color: 'var(--ig-text)', display: 'flex', alignItems: 'center' }}
              >
                <FaShare />
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                aria-label={saved ? 'Unsave' : 'Save'}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: '1.25rem', color: 'var(--ig-text)', display: 'flex', alignItems: 'center', marginLeft: 'auto' }}
              >
                {saved ? <FaBookmark /> : <FaRegBookmark />}
              </button>
            </div>
            <p style={{ fontWeight: 700, fontSize: '0.875rem', margin: '0 0 4px' }}>
              {likeCount.toLocaleString()} {likeCount === 1 ? 'like' : 'likes'}
            </p>
          </div>

          {/* ── Comment input ── */}
          <form
            onSubmit={handleSubmit}
            style={{
              display: 'flex', gap: 10, padding: '10px 16px',
              borderTop: '1px solid var(--ig-border)',
              alignItems: 'center', flexShrink: 0,
            }}
          >
            <input
              ref={inputRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSubmit(); } }}
              placeholder="Add a comment…"
              maxLength={300}
              disabled={submitting}
              style={{
                flex: 1, background: 'none', border: 'none', outline: 'none',
                color: 'var(--ig-text)', fontSize: '0.875rem', padding: '4px 0',
              }}
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={!text.trim() || submitting}
              style={{
                background: 'none', border: 'none',
                cursor: text.trim() ? 'pointer' : 'default',
                color: text.trim() ? 'var(--ig-accent)' : 'var(--ig-text-2)',
                fontWeight: 700, fontSize: '0.875rem', padding: 0,
                transition: 'color 0.15s',
              }}
            >
              {submitting ? '…' : 'Post'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CommentModal;
