import React, { useRef, useState } from 'react';
import { FaTimes, FaImage, FaVideo, FaHashtag, FaGlobe, FaLock, FaUserFriends, FaMagic } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { createPost } from '../../features/posts/postsSlice';

interface Props {
  show:    boolean;
  onClose: () => void;
}

type Privacy = 'public' | 'followers' | 'private';

const PRIVACY_OPTIONS: { value: Privacy; label: string; icon: React.ReactNode }[] = [
  { value: 'public',    label: 'Everyone',       icon: <FaGlobe /> },
  { value: 'followers', label: 'Followers only',  icon: <FaUserFriends /> },
  { value: 'private',   label: 'Only me',         icon: <FaLock /> },
];

// CSS filter presets (US 03 — photo enhancement)
const FILTERS: { name: string; css: string }[] = [
  { name: 'Normal',    css: 'none' },
  { name: 'Clarendon', css: 'contrast(1.2) saturate(1.35)' },
  { name: 'Gingham',   css: 'brightness(1.05) hue-rotate(-10deg) sepia(0.2)' },
  { name: 'Moon',      css: 'grayscale(1) brightness(1.1) contrast(1.1)' },
  { name: 'Lark',      css: 'contrast(0.9) brightness(1.1) saturate(1.2)' },
  { name: 'Reyes',     css: 'sepia(0.3) contrast(0.9) brightness(1.1) saturate(0.75)' },
  { name: 'Ludwig',    css: 'brightness(1.05) contrast(1.05) saturate(0.9)' },
  { name: 'Slumber',   css: 'saturate(0.66) brightness(1.05) sepia(0.15)' },
];

const CreatePostModal: React.FC<Props> = ({ show, onClose }) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);

  const [caption,        setCaption]        = useState('');
  const [hashtags,       setHashtags]       = useState('');
  const [privacy,        setPrivacy]        = useState<Privacy>('public');
  const [preview,        setPreview]        = useState<string | null>(null);
  const [fileType,       setFileType]       = useState<'image' | 'video' | null>(null);
  const [activeFilter,   setActiveFilter]   = useState<string>('none');
  const [showFilters,    setShowFilters]    = useState(false);
  const [submitting,     setSubmitting]     = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);

  if (!show) return null;

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) { toast.error('File must be under 50 MB.'); return; }

    const isVideo = file.type.startsWith('video/');
    setFileType(isVideo ? 'video' : 'image');
    setPreview(URL.createObjectURL(file));
  };

  const handleRemoveMedia = () => {
    setPreview(null);
    setFileType(null);
    setActiveFilter('none');
    setShowFilters(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!caption.trim() && !preview) {
      toast.error('Add a photo/video or a caption before posting.');
      return;
    }
    setSubmitting(true);
    try {
      await dispatch(
        createPost({
          image:   preview || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1000&q=80',
          caption: caption.trim(),
          hashtags: hashtags
            .split(/\s+|,/)
            .map((t) => t.trim().replace(/^#/, ''))
            .filter(Boolean),
          privacy,
          authorId: user?.id ?? 'me',
        })
      ).unwrap();
      toast.success('Post shared!');
      onClose();
      // Reset form
      setCaption(''); setHashtags(''); setPrivacy('public');
      setPreview(null); setFileType(null);
    } catch {
      toast.error('Failed to share post. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    /* Backdrop */
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 2000,
        background: 'rgba(0,0,0,0.65)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20,
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{
          background: 'var(--ig-surface)',
          border: '1px solid var(--ig-border)',
          borderRadius: 12,
          width: '100%',
          maxWidth: 600,
          maxHeight: '90vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* ── Header ── */}
        <div
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '14px 16px',
            borderBottom: '1px solid var(--ig-border)',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--ig-text)', fontSize: '1.1rem', cursor: 'pointer' }}
          >
            <FaTimes />
          </button>
          <h6 style={{ margin: 0, fontWeight: 700, fontSize: '1rem' }}>Create new post</h6>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            style={{
              background: 'none', border: 'none',
              color: submitting ? 'var(--ig-text-2)' : 'var(--ig-accent)',
              fontWeight: 700, fontSize: '0.9rem', cursor: submitting ? 'not-allowed' : 'pointer',
            }}
          >
            {submitting ? 'Sharing…' : 'Share'}
          </button>
        </div>

        {/* ── Body ── */}
        <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column' }}>

          {/* Author row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px' }}>
            <img
              src={user?.avatar || `https://i.pravatar.cc/150?img=1`}
              alt={user?.name}
              style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover' }}
            />
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.875rem', margin: 0 }}>{user?.username}</p>
              {/* Privacy selector */}
              <select
                value={privacy}
                onChange={(e) => setPrivacy(e.target.value as Privacy)}
                style={{
                  background: 'var(--ig-surface-2)',
                  border: '1px solid var(--ig-border)',
                  borderRadius: 6,
                  padding: '1px 6px',
                  fontSize: '0.72rem',
                  color: 'var(--ig-text)',
                  cursor: 'pointer',
                }}
              >
                {PRIVACY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Caption */}
          <div style={{ padding: '0 16px', flex: 1 }}>
            <textarea
              placeholder={`What's on your mind, ${user?.name?.split(' ')[0] ?? ''}?`}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              maxLength={2200}
              style={{
                width: '100%',
                minHeight: 100,
                border: 'none',
                outline: 'none',
                resize: 'none',
                fontSize: '0.9rem',
                background: 'transparent',
                color: 'var(--ig-text)',
                fontFamily: 'inherit',
              }}
            />
            <p style={{ textAlign: 'right', fontSize: '0.72rem', color: 'var(--ig-text-2)' }}>
              {caption.length}/2200
            </p>
          </div>

          {/* Media preview */}
          {preview && (
            <>
              <div style={{ position: 'relative', margin: '0 16px', borderRadius: 8, overflow: 'hidden', marginBottom: 0 }}>
                {fileType === 'video' ? (
                  <video
                    src={preview}
                    controls
                    style={{ width: '100%', maxHeight: 320, objectFit: 'cover', borderRadius: 8 }}
                  />
                ) : (
                  <img
                    src={preview}
                    alt="Preview"
                    style={{
                      width: '100%', maxHeight: 320, objectFit: 'cover', borderRadius: 8,
                      filter: activeFilter,
                      transition: 'filter 0.25s ease',
                    }}
                  />
                )}
                <button
                  type="button"
                  onClick={handleRemoveMedia}
                  style={{
                    position: 'absolute', top: 8, right: 8,
                    background: 'rgba(0,0,0,0.6)', color: '#fff',
                    border: 'none', borderRadius: '50%',
                    width: 28, height: 28,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', fontSize: '0.8rem',
                  }}
                >
                  <FaTimes />
                </button>
                {/* Filter toggle button (images only) */}
                {fileType === 'image' && (
                  <button
                    type="button"
                    onClick={() => setShowFilters((p) => !p)}
                    style={{
                      position: 'absolute', bottom: 8, right: 8,
                      background: showFilters ? 'var(--ig-accent)' : 'rgba(0,0,0,0.6)',
                      color: '#fff',
                      border: 'none', borderRadius: 6,
                      padding: '4px 10px',
                      fontSize: '0.75rem', fontWeight: 600,
                      display: 'flex', alignItems: 'center', gap: 5,
                      cursor: 'pointer',
                    }}
                  >
                    <FaMagic style={{ fontSize: '0.7rem' }} /> Filter
                  </button>
                )}
              </div>

              {/* Filter strip (US 03 — photo enhancement) */}
              {fileType === 'image' && showFilters && (
                <div
                  style={{
                    display: 'flex',
                    gap: 10,
                    overflowX: 'auto',
                    padding: '10px 16px',
                    borderBottom: '1px solid var(--ig-border)',
                    scrollbarWidth: 'none',
                  }}
                >
                  {FILTERS.map((f) => (
                    <button
                      key={f.name}
                      type="button"
                      onClick={() => setActiveFilter(f.css)}
                      style={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
                        border: 'none', background: 'none', cursor: 'pointer', flexShrink: 0,
                      }}
                    >
                      <div
                        style={{
                          width: 60, height: 60, borderRadius: 6, overflow: 'hidden',
                          border: activeFilter === f.css
                            ? '2px solid var(--ig-accent)'
                            : '2px solid var(--ig-border)',
                        }}
                      >
                        <img
                          src={preview}
                          alt={f.name}
                          style={{
                            width: '100%', height: '100%', objectFit: 'cover',
                            filter: f.css,
                          }}
                        />
                      </div>
                      <span style={{ fontSize: '0.65rem', color: activeFilter === f.css ? 'var(--ig-accent)' : 'var(--ig-text-2)', fontWeight: activeFilter === f.css ? 700 : 400 }}>
                        {f.name}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Hashtags */}
          <div
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 16px',
              borderTop: '1px solid var(--ig-border)',
            }}
          >
            <FaHashtag style={{ color: 'var(--ig-text-2)', flexShrink: 0 }} />
            <input
              placeholder="Add hashtags (e.g. travel, photography)"
              value={hashtags}
              onChange={(e) => setHashtags(e.target.value)}
              style={{
                flex: 1, border: 'none', outline: 'none',
                background: 'transparent', color: 'var(--ig-text)',
                fontSize: '0.875rem', fontFamily: 'inherit',
              }}
            />
          </div>

          {/* ── Media upload / choose row ── */}
          <div
            style={{
              display: 'flex',
              borderTop: '1px solid var(--ig-border)',
            }}
          >
            <label
              htmlFor="post-media-upload"
              style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: 8, padding: '12px',
                cursor: 'pointer',
                color: 'var(--ig-text-2)', fontSize: '0.875rem', fontWeight: 600,
                borderRight: '1px solid var(--ig-border)',
                transition: 'background 0.15s',
              }}
            >
              <FaImage /> Photo
            </label>
            <label
              htmlFor="post-media-upload"
              style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: 8, padding: '12px',
                cursor: 'pointer',
                color: 'var(--ig-text-2)', fontSize: '0.875rem', fontWeight: 600,
                transition: 'background 0.15s',
              }}
            >
              <FaVideo /> Video
            </label>
            <input
              id="post-media-upload"
              ref={fileRef}
              type="file"
              accept="image/*,video/*"
              style={{ display: 'none' }}
              onChange={handleFile}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePostModal;
