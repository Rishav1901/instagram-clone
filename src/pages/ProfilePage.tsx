import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FaThLarge, FaBookmark, FaHeart, FaRegComment, FaCog } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { postApi } from '../api/postApi';
import { followApi } from '../api/followApi';
import api from '../api/axiosConfig';
import FollowButton from '../components/user/FollowButton';
import CommentModal from '../components/post/CommentModal';
import { Routes as R } from '../constants/routes';
import { UserProfile } from '../types/auth';
import { PostItem } from '../types/post';

type TabKey = 'posts' | 'saved';

const ProfilePage: React.FC = () => {
  const [searchParams]       = useSearchParams();
  const { user: currentUser, openCreatePost } = useAuth();

  const [userPosts,     setUserPosts]     = useState<PostItem[]>([]);
  const [savedPosts,    setSavedPosts]    = useState<PostItem[]>([]);
  const [postsLoading,  setPostsLoading]  = useState(false);
  const [viewedUser,    setViewedUser]    = useState<UserProfile | null>(null);
  const [viewedLoading, setViewedLoading] = useState(false);
  const [isFollowing,   setIsFollowing]   = useState(false);
  const [followerDelta, setFollowerDelta] = useState(0);
  const [tab,           setTab]           = useState<TabKey>('posts');
  const [selectedPost,  setSelectedPost]  = useState<PostItem | null>(null);

  const viewingUsername = searchParams.get('u');
  const isOwnProfile    = !viewingUsername || viewingUsername === currentUser?.username;
  const profileUser     = isOwnProfile ? currentUser : viewedUser;

  // Fetch other user profile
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

  // Fetch user posts
  useEffect(() => {
    const uid = isOwnProfile ? currentUser?.id : viewedUser?.id;
    if (!uid) return;
    setPostsLoading(true);
    postApi.getUserPosts(uid)
      .then((r) => setUserPosts((r.data as any)?.data ?? []))
      .catch(() => setUserPosts([]))
      .finally(() => setPostsLoading(false));
  }, [currentUser?.id, isOwnProfile, viewedUser?.id]);

  // Check follow status
  useEffect(() => {
    setFollowerDelta(0);
    if (!isOwnProfile && viewedUser?.id) {
      followApi.checkFollowStatus(viewedUser.id)
        .then((r) => setIsFollowing(Boolean((r.data as any)?.data?.isFollowing)))
        .catch(() => setIsFollowing(false));
    }
  }, [isOwnProfile, viewedUser?.id]);

  // Fetch saved posts when the Saved tab is opened (only for own profile)
  useEffect(() => {
    if (tab !== 'saved' || !isOwnProfile) return;
    setPostsLoading(true);
    postApi.getSavedPosts()
      .then((r) => setSavedPosts((r.data as any)?.data ?? []))
      .catch(() => setSavedPosts([]))
      .finally(() => setPostsLoading(false));
  }, [tab, isOwnProfile]);

  const handleFollowToggle = (nowFollowing: boolean) => {
    setIsFollowing(nowFollowing);
    setFollowerDelta((d) => d + (nowFollowing ? 1 : -1));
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
  const posts       = tab === 'saved' ? savedPosts : userPosts;

  return (
    <>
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
                  <button className="ig-btn-edit" type="button" onClick={openCreatePost}>
                    + Post
                  </button>
                  <Link to={R.settings} className="ig-btn-edit" style={{ padding: '6px 10px' }} aria-label="Settings">
                    <FaCog />
                  </Link>
                </>
              ) : profileUser && (
                <FollowButton
                  userId={profileUser.id}
                  username={profileUser.username}
                  initialFollowing={isFollowing}
                  variant="profile"
                  onToggle={handleFollowToggle}
                />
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
          { key: 'posts', icon: <FaThLarge />,  label: 'Posts' },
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
      {postsLoading ? (
        <div className="ig-post-grid">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="ig-grid-item ig-grid-skeleton" />
          ))}
        </div>
      ) : posts.length > 0 ? (
        <div className="ig-post-grid">
          {posts.map((post) => (
            <div
              key={post.id}
              className="ig-grid-item"
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedPost(post)}
            >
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
            {tab === 'posts' ? 'No posts yet' : 'No saved posts'}
          </p>
          {isOwnProfile && tab === 'posts' && (
            <p className="ig-empty-desc">Share your first photo or video.</p>
          )}
        </div>
      )}
    </div>

      {selectedPost && (
        <CommentModal
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
          onCommentAdded={() =>
            setUserPosts((prev) =>
              prev.map((p) => p.id === selectedPost.id ? { ...p, comments: p.comments + 1 } : p)
            )
          }
        />
      )}
    </>
  );
};

export default ProfilePage;
