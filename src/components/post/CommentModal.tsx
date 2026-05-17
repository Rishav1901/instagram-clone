import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaTimes, FaHeart, FaRegHeart } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { PostItem } from '../../types/post';
import { postService } from '../../services/postService';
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
  post:          PostItem;
  onClose:       () => void;
  onCommentAdded: () => void;   // tells PostCard to bump its count
}

function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (isNaN(diff) || diff < 0) return '';
  if (diff < 60)   return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

const CommentModal: React.FC<CommentModalProps> = ({ post, onClose, onCommentAdded }) => {
  const navigate    = useNavigate();
  const inputRef    = useRef<HTMLInputElement>(null);

  const [commentList, setCommentList] = useState<Comment[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [text,        setText]        = useState('');
  const [submitting,  setSubmitting]  = useState(false);
  const [likedCmts,   setLikedCmts]  = useState<Set<string>>(new Set());

  // Load comments on open
  useEffect(() => {
    setLoading(true);
    postService.getComments(post.id)
      .then((res) => {
        const data = (res.data as any)?.data ?? [];
        setCommentList(data);
      })
      .catch(() => setCommentList([]))
      .finally(() => setLoading(false));

    // Auto-focus the input
    setTimeout(() => inputRef.current?.focus(), 100);
  }, [post.id]);

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || submitting) return;
    setText('');
    setSubmitting(true);

    // Optimistic: add comment to local list immediately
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
      const res = await postService.addComment(post.id, trimmed);
      const saved = (res.data as any)?.data as Comment;
      // Replace optimistic entry with real one from server
      setCommentList((prev) =>
        prev.map((c) => (c.id === optimistic.id ? { ...optimistic, ...saved } : c))
      );
    } catch {
      // Roll back on failure
      setCommentList((prev) => prev.filter((c) => c.id !== optimistic.id));
      onCommentAdded(); // undo the count bump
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

  return (
    /* Backdrop */
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 2000,
        background: 'rgba(0,0,0,0.75)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      {/* Modal */}
      <div
        style={{
          background: 'var(--ig-surface)',
          borderRadius: 12,
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          maxWidth: 500,
          maxHeight: '90vh',
          overflow: 'hidden',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 16px',
          borderBottom: '1px solid var(--ig-border)',
          fontWeight: 700, fontSize: '0.95rem',
        }}>
          <span>Comments</span>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ig-text)', fontSize: '1.1rem', padding: 4 }}
            aria-label="Close"
          >
            <FaTimes />
          </button>
        </div>

        {/* ── Post caption row ── */}
        <div style={{
          display: 'flex', gap: 12, padding: '12px 16px',
          borderBottom: '1px solid var(--ig-border)',
        }}>
          <img
            src={post.author.avatar}
            alt={post.author.username}
            style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, cursor: 'pointer' }}
            onClick={() => { onClose(); navigate(`${R.profile}?u=${post.author.username}`); }}
          />
          <div>
            <button
              type="button"
              onClick={() => { onClose(); navigate(`${R.profile}?u=${post.author.username}`); }}
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontWeight: 700, fontSize: '0.875rem', color: 'var(--ig-text)', marginRight: 6 }}
            >
              {post.author.username}
            </button>
            <span style={{ fontSize: '0.875rem', color: 'var(--ig-text)' }}>{post.caption}</span>
          </div>
        </div>

        {/* ── Comment list (scrollable) ── */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
          {loading ? (
            <p style={{ textAlign: 'center', color: 'var(--ig-text-2)', padding: '24px 0', fontSize: '0.875rem' }}>
              Loading…
            </p>
          ) : commentList.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--ig-text-2)', padding: '24px 0', fontSize: '0.875rem' }}>
              No comments yet. Be the first!
            </p>
          ) : (
            commentList.map((c) => (
              <div key={c.id} style={{ display: 'flex', gap: 12, padding: '8px 16px', alignItems: 'flex-start' }}>
                <img
                  src={c.author.avatar || `https://i.pravatar.cc/36?u=${c.author.username}`}
                  alt={c.author.username}
                  style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, cursor: 'pointer' }}
                  onClick={() => { onClose(); navigate(`${R.profile}?u=${c.author.username}`); }}
                />
                <div style={{ flex: 1 }}>
                  <button
                    type="button"
                    onClick={() => { onClose(); navigate(`${R.profile}?u=${c.author.username}`); }}
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem', color: 'var(--ig-text)', marginRight: 6 }}
                  >
                    {c.author.username}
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

        {/* ── Comment input ── */}
        <form
          onSubmit={handleSubmit}
          style={{
            display: 'flex', gap: 10, padding: '12px 16px',
            borderTop: '1px solid var(--ig-border)',
            alignItems: 'center',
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
              background: 'none', border: 'none', cursor: text.trim() ? 'pointer' : 'default',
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
  );
};

export default CommentModal;
