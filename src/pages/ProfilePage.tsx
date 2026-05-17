import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FaThLarge, FaPlay, FaBookmark, FaHeart, FaRegComment, FaCog } from 'react-icons/fa';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { fetchUserPosts, openCreatePost } from '../features/posts/postsSlice';
import { followUser, unfollowUser, checkFollowing } from '../features/follow/followSlice';
import { Routes as R } from '../constants/routes';
import { UserProfile } from '../types/auth';
import { toast } from 'react-toastify';
import api from '../api/axiosConfig';

type TabKey = 'posts' | 'reels' | 'saved';

const ProfilePage: React.FC = () => {
  const dispatch               = useAppDispatch();
  const [searchParams]         = useSearchParams();
  const { user: currentUser }  = useAppSelector((s) => s.auth);
  const { userPosts, loading } = useAppSelector((s) => s.posts);
  const { isFollowing, loading: followLoading } = useAppSelector((s) => s.follow);

  const [tab, setTab]                   = useState<TabKey>('posts');
  const [followerDelta, setFollowerDelta] = useState(0);
  const [viewedUser, setViewedUser]       = useState<UserProfile | null>(null);
  const [viewedLoading, setViewedLoading] = useState(false);

  const viewingUsername = searchParams.get('u');
  const isOwnProfile    = !viewingUsername || viewingUsername === currentUser?.username;
  const profileUser     = isOwnProfile ? currentUser : viewedUser;

  // Fetch other user's profile when visiting a different profile
  useEffect(() => {
    if (!isOwnProfile && viewingUsername) {
      setViewedLoading(true);
      api.get(`/auth/users/${viewingUsername}`)
        .then((res) => setViewedUser((res.data as any)?.data ?? null))
        .catch(() => setViewedUser(null))
        .finally(() => setViewedLoading(false));
    } else {
      setViewedUser(null);
    }
  }, [viewingUsername, isOwnProfile]);

  useEffect(() => {
    const uid = isOwnProfile ? currentUser?.id : viewedUser?.id;
    if (uid) dispatch(fetchUserPosts(uid));
  }, [dispatch, currentUser?.id, isOwnProfile, viewedUser?.id]);

  useEffect(() => {
    setFollowerDelta(0);
    if (!isOwnProfile && viewedUser?.id) {
      dispatch(checkFollowing(viewedUser.id));
    }
  }, [dispatch, isOwnProfile, viewedUser?.id]);

  const handleFollowToggle = async () => {
    if (!profileUser?.id) return;
    setFollowerDelta((d) => d + (isFollowing ? -1 : 1));
    try {
      if (isFollowing) {
        await dispatch(unfollowUser(profileUser.id)).unwrap();
        toast.success(`Unfollowed ${profileUser.username}`);
      } else {
        await dispatch(followUser(profileUser.id)).unwrap();
        toast.success(`Following ${profileUser.username}`);
      }
    } catch (err: any) {
      setFollowerDelta((d) => d + (isFollowing ? 1 : -1));
      toast.error(err ?? 'Action failed.');
    }
  };

  if (!currentUser) {
    return (
      <div className="ig-empty" style={{ minHeight: '60vh' }}>
        <p className="ig-empty-title">Please log in to view your profile.</p>
      </div>
    );
  }

  if (!isOwnProfile && viewedLoading) {
    return (
      <div className="ig-empty" style={{ minHeight: '60vh' }}>
        <p className="ig-empty-title">Loading profile…</p>
      </div>
    );
  }

  if (!isOwnProfile && !viewedUser) {
    return (
      <div className="ig-empty" style={{ minHeight: '60vh' }}>
        <p className="ig-empty-title">User not found.</p>
      </div>
    );
  }

  const displayUser = profileUser ?? currentUser;
  const posts       = tab === 'posts' ? userPosts : [];

  return (
    <div className="ig-profile-page">

      {/* ── Profile header ── */}
      <div className="ig-profile-header">
        <div className="ig-profile-av-wrap">
          <img
            className="ig-profile-av"
            src={displayUser.avatar || `https://i.pravatar.cc/150?u=${displayUser.username}`}
            alt={displayUser.name}
          />
        </div>

        <div className="ig-profile-info">
          <div className="ig-profile-name-row">
            <span className="ig-profile-username">{displayUser.username}</span>

            <div className="ig-profile-actions">
              {isOwnProfile ? (
                <>
                  <Link to={R.editProfile} className="ig-btn-edit">Edit profile</Link>
                  <button
                    className="ig-btn-edit"
                    type="button"
                    onClick={() => dispatch(openCreatePost())}
                  >
                    + Post
                  </button>
                  <Link to={R.settings} className="ig-btn-edit" style={{ padding: '6px 10px' }} aria-label="Settings">
                    <FaCog />
                  </Link>
                </>
              ) : (
                <button
                  className={`ig-btn-follow${isFollowing ? ' following' : ''}`}
                  type="button"
                  disabled={followLoading}
                  onClick={handleFollowToggle}
                >
                  {followLoading ? '…' : isFollowing ? 'Following' : 'Follow'}
                </button>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="ig-profile-stats">
            <div>
              <span className="ig-stat-num">{displayUser.postsCount ?? userPosts.length}</span>{' '}
              <span className="ig-stat-label">posts</span>
            </div>
            <div>
              <span className="ig-stat-num">
                {Math.max(0, (displayUser.followersCount ?? 0) + followerDelta).toLocaleString()}
              </span>{' '}
              <span className="ig-stat-label">followers</span>
            </div>
            <div>
              <span className="ig-stat-num">{(displayUser.followingCount ?? 0).toLocaleString()}</span>{' '}
              <span className="ig-stat-label">following</span>
            </div>
          </div>

          {/* Bio */}
          <span className="ig-profile-bio-name">{displayUser.name}</span>
          {displayUser.website && (
            <a
              href={displayUser.website}
              target="_blank"
              rel="noopener noreferrer"
              className="ig-profile-website"
            >
              {displayUser.website}
            </a>
          )}
          <p className="ig-profile-bio-text">
            {displayUser.bio || 'Sharing everyday moments ✨'}
          </p>
        </div>
      </div>

      {/* ── Tab navigation ── */}
      <div className="ig-profile-tabs">
        {([
          { key: 'posts', icon: <FaThLarge />, label: 'Posts'  },
          { key: 'reels', icon: <FaPlay />,    label: 'Reels'  },
          { key: 'saved', icon: <FaBookmark />, label: 'Saved' },
        ] as { key: TabKey; icon: React.ReactNode; label: string }[]).map(({ key, icon, label }) => (
          <button
            key={key}
            className={`ig-tab-btn${tab === key ? ' active' : ''}`}
            onClick={() => setTab(key)}
            type="button"
          >
            {icon} {label}
          </button>
        ))}
      </div>

      {/* ── Post grid ── */}
      {loading ? (
        <div className="ig-post-grid">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="ig-grid-item ig-grid-skeleton" />
          ))}
        </div>
      ) : posts.length > 0 ? (
        <div className="ig-post-grid">
          {posts.map((post) => (
            <div key={post.id} className="ig-grid-item">
              <img src={post.image} alt="" loading="lazy" />
              <div className="ig-grid-overlay">
                <span className="ig-grid-stat"><FaHeart /> {post.likes.toLocaleString()}</span>
                <span className="ig-grid-stat"><FaRegComment /> {post.comments}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="ig-empty" style={{ minHeight: 200 }}>
          <p className="ig-empty-title">
            {tab === 'posts' ? 'No posts yet' : tab === 'reels' ? 'No reels yet' : 'No saved posts'}
          </p>
          {isOwnProfile && tab === 'posts' && (
            <p className="ig-empty-desc">Share your first photo or video.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
