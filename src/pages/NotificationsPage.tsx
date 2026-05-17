import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Routes as R } from '../constants/routes';

interface Notification {
  id:       string;
  avatar:   string;
  username: string;                // navigable username
  action:   string;                // e.g. "liked your photo."
  extra?:   string;                // e.g. "and 2 others liked your photo."
  time:     string;
  thumb?:   string;
  unread:   boolean;
}

const NOTIFICATIONS: Notification[] = [
  {
    id: 'n1', username: 'ava.rivera',
    avatar: 'https://i.pravatar.cc/150?img=28',
    action: 'liked your photo.', time: '2m',
    thumb: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=100&q=80',
    unread: true,
  },
  {
    id: 'n2', username: 'mia.lo',
    avatar: 'https://i.pravatar.cc/150?img=45',
    action: 'started following you.', time: '14m',
    unread: true,
  },
  {
    id: 'n3', username: 'leopark',
    avatar: 'https://i.pravatar.cc/150?img=12',
    action: 'commented: "Stunning shot! 🔥"', time: '1h',
    thumb: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80',
    unread: false,
  },
  {
    id: 'n4', username: 'nina.paige',
    avatar: 'https://i.pravatar.cc/150?img=65',
    action: 'liked your photo.', extra: 'and 2 others liked your photo.',
    time: '3h',
    thumb: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=100&q=80',
    unread: false,
  },
  {
    id: 'n5', username: 'julesmoss',
    avatar: 'https://i.pravatar.cc/150?img=33',
    action: 'mentioned you in a comment: "check out @you!"', time: '5h',
    unread: false,
  },
  {
    id: 'n6', username: 'cam.design',
    avatar: 'https://i.pravatar.cc/150?img=18',
    action: 'started following you.', time: '1d',
    unread: false,
  },
  {
    id: 'n7', username: 'zara.quinn',
    avatar: 'https://i.pravatar.cc/150?img=47',
    action: 'liked your story.', time: '2d',
    unread: false,
  },
];

const NotificationsPage: React.FC = () => {
  const newNotifs = NOTIFICATIONS.filter((n) => n.unread);
  const oldNotifs = NOTIFICATIONS.filter((n) => !n.unread);

  return (
    <div className="ig-notif-page">
      <h4 style={{ fontWeight: 600, marginBottom: 4 }}>Activity</h4>

      {newNotifs.length > 0 && (
        <>
          <p className="ig-notif-section-title">New</p>
          <div className="ig-card mb-4">
            {newNotifs.map((n) => <NotifItem key={n.id} n={n} />)}
          </div>
        </>
      )}

      <p className="ig-notif-section-title">Earlier</p>
      <div className="ig-card">
        {oldNotifs.map((n) => <NotifItem key={n.id} n={n} />)}
      </div>
    </div>
  );
};

const NotifItem: React.FC<{ n: Notification }> = ({ n }) => {
  const navigate = useNavigate();
  const goProfile = () => navigate(`${R.profile}?u=${n.username}`);

  return (
    <div
      className="ig-notif-item"
      style={{ background: n.unread ? 'rgba(0,149,246,0.05)' : undefined }}
    >
      <img
        className="ig-notif-av"
        src={n.avatar}
        alt={n.username}
        onClick={goProfile}
        style={{ cursor: 'pointer' }}
      />
      <div className="ig-notif-text">
        <span
          className="ig-notif-user"
          onClick={goProfile}
          style={{ cursor: 'pointer' }}
        >
          {n.username}
        </span>
        {' '}{n.action}{' '}
        <span className="ig-notif-time">{n.time}</span>
      </div>
      {n.thumb && <img className="ig-notif-thumb" src={n.thumb} alt="" />}
      {n.unread && <span className="ig-notif-dot" />}
    </div>
  );
};

export default NotificationsPage;
