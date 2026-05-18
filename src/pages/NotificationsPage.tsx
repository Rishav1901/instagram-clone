import React, { useEffect, useState } from 'react';
import { followApi } from '../api/followApi';
import { useAuth } from '../context/AuthContext';
import { NotificationItem } from '../types/user';

function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (isNaN(diff) || diff < 0) return '';
  if (diff < 60)    return 'just now';
  if (diff < 3600)  return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

const NotificationsPage: React.FC = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    followApi
      .getNotifications(user.id)
      .then((res) => setNotifications((res.data as any)?.data ?? []))
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  }, [user?.id]);

  const handleMarkRead = async (id: string) => {
    await followApi.markNotificationRead(id).catch(() => {});
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const newNotifs  = notifications.filter((n) => !n.read);
  const oldNotifs  = notifications.filter((n) => n.read);

  if (loading) {
    return (
      <div className="ig-notif-page">
        <p style={{ color: 'var(--ig-text-2)', textAlign: 'center', paddingTop: 40 }}>
          Loading…
        </p>
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="ig-notif-page">
        <h4 style={{ fontWeight: 600, marginBottom: 4 }}>Activity</h4>
        <p style={{ color: 'var(--ig-text-2)', textAlign: 'center', paddingTop: 40, fontSize: '0.9rem' }}>
          No notifications yet.
        </p>
      </div>
    );
  }

  return (
    <div className="ig-notif-page">
      <h4 style={{ fontWeight: 600, marginBottom: 4 }}>Activity</h4>

      {newNotifs.length > 0 && (
        <>
          <p className="ig-notif-section-title">New</p>
          <div className="ig-card mb-4">
            {newNotifs.map((n) => (
              <NotifItem key={n.id} n={n} onRead={handleMarkRead} />
            ))}
          </div>
        </>
      )}

      {oldNotifs.length > 0 && (
        <>
          <p className="ig-notif-section-title">Earlier</p>
          <div className="ig-card">
            {oldNotifs.map((n) => (
              <NotifItem key={n.id} n={n} onRead={handleMarkRead} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

interface NotifItemProps {
  n: NotificationItem;
  onRead: (id: string) => void;
}

const NotifItem: React.FC<NotifItemProps> = ({ n, onRead }) => (
  <div
    className="ig-notif-item"
    style={{ background: !n.read ? 'rgba(0,149,246,0.05)' : undefined, cursor: 'pointer' }}
    onClick={() => { if (!n.read) onRead(n.id); }}
  >
    <img
      className="ig-notif-av"
      src={`https://i.pravatar.cc/150?u=${n.senderId}`}
      alt="sender"
    />
    <div className="ig-notif-text">
      <span style={{ fontSize: '0.875rem', color: 'var(--ig-text)' }}>{n.message}</span>
      {' '}
      <span className="ig-notif-time">{timeAgo(n.createdAt)}</span>
    </div>
    {!n.read && <span className="ig-notif-dot" />}
  </div>
);

export default NotificationsPage;
