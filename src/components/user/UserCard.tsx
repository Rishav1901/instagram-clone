import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { followUser, unfollowUser } from '../../features/follow/followSlice';
import { SearchResult } from '../../types/user';

interface UserCardProps {
  user:      SearchResult;
  showBio?:  boolean;
}

function fmtCount(n?: number): string {
  if (n === undefined || n === null) return '';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export const UserCard: React.FC<UserCardProps> = ({ user, showBio = true }) => {
  const dispatch               = useAppDispatch();
  const [following, setFollowing] = useState(false);
  const [loading,   setLoading]   = useState(false);

  const handleToggle = async () => {
    setLoading(true);
    try {
      if (following) {
        await dispatch(unfollowUser(user.id)).unwrap();
        setFollowing(false);
        toast.success(`Unfollowed ${user.username}`);
      } else {
        await dispatch(followUser(user.id)).unwrap();
        setFollowing(true);
        toast.success(`Following ${user.username}`);
      }
    } catch (err: any) {
      toast.error(err ?? 'Action failed.');
    } finally {
      setLoading(false);
    }
  };

  const hasStats = user.followersCount !== undefined || user.postsCount !== undefined;

  return (
    <div className="ig-user-card">
      <img className="ig-user-av" src={user.avatar} alt={user.name} />

      <div className="ig-user-info" style={{ flex: 1 }}>
        <p className="ig-user-name mb-0">{user.username}</p>
        <p className="ig-user-handle mb-0">{user.name}</p>
        {showBio && user.bio && (
          <p className="ig-user-bio mb-0">{user.bio}</p>
        )}
        {hasStats && (
          <p style={{ fontSize: '0.72rem', color: 'var(--ig-text-2)', margin: '2px 0 0', display: 'flex', gap: 10 }}>
            {user.followersCount !== undefined && (
              <span><strong style={{ color: 'var(--ig-text)' }}>{fmtCount(user.followersCount)}</strong> followers</span>
            )}
            {user.postsCount !== undefined && (
              <span><strong style={{ color: 'var(--ig-text)' }}>{user.postsCount}</strong> posts</span>
            )}
          </p>
        )}
      </div>

      <button
        className={`ig-follow-btn${following ? ' following' : ''}`}
        type="button"
        disabled={loading}
        onClick={handleToggle}
      >
        {loading ? '…' : following ? 'Following' : 'Follow'}
      </button>
    </div>
  );
};
