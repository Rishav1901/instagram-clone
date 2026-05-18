import React, { useState } from 'react';
import { FaUserCheck, FaUserPlus, FaUserTimes } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { followApi } from '../../api/followApi';

export type FollowVariant = 'pill' | 'text' | 'profile';

interface FollowButtonProps {
  userId:          string;
  username:        string;
  initialFollowing?: boolean;
  variant?:        FollowVariant;
  onToggle?:       (nowFollowing: boolean) => void;
}

const FollowButton: React.FC<FollowButtonProps> = ({
  userId,
  username,
  initialFollowing = false,
  variant = 'pill',
  onToggle,
}) => {
  const [following, setFollowing] = useState(initialFollowing);
  const [loading,   setLoading]   = useState(false);
  const [hovered,   setHovered]   = useState(false);

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (loading) return;
    setLoading(true);
    const next = !following;
    setFollowing(next);           // optimistic
    try {
      if (following) {
        await followApi.unfollowUser(userId);
        toast.success(`Unfollowed ${username}`);
      } else {
        await followApi.followUser(userId);
        toast.success(`Following ${username}`);
      }
      onToggle?.(next);
    } catch (err: any) {
      setFollowing(!next);        // rollback
      toast.error(err?.message ?? 'Action failed.');
    } finally {
      setLoading(false);
    }
  };

  const baseClass = `ig-follow-btn ig-follow-btn--${variant}`;
  const stateClass = following
    ? hovered ? ' unfollow' : ' following'
    : '';

  const label = loading
    ? null
    : following
    ? hovered ? 'Unfollow' : 'Following'
    : 'Follow';

  const icon = loading ? null : following
    ? hovered ? <FaUserTimes /> : <FaUserCheck />
    : <FaUserPlus />;

  return (
    <button
      type="button"
      className={`${baseClass}${stateClass}`}
      disabled={loading}
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label={following ? `Unfollow ${username}` : `Follow ${username}`}
    >
      {loading ? (
        <span className="ig-follow-spinner" />
      ) : (
        <>
          {icon && <span className="ig-follow-btn-icon">{icon}</span>}
          {label}
        </>
      )}
    </button>
  );
};

export default FollowButton;
