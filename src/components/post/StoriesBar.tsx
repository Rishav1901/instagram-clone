import React, { useState } from 'react';
import { FaPlus } from 'react-icons/fa';
import { useAppSelector } from '../../hooks/useAppSelector';

const STORY_USERS = [
  { id: 's1', handle: 'priya.sharma', avatar: 'https://i.pravatar.cc/150?img=5'  },
  { id: 's2', handle: 'marcus_chen',  avatar: 'https://i.pravatar.cc/150?img=8'  },
  { id: 's3', handle: 'sofia.patel',  avatar: 'https://i.pravatar.cc/150?img=47' },
  { id: 's4', handle: 'jakemorrison', avatar: 'https://i.pravatar.cc/150?img=15' },
  { id: 's5', handle: 'zara.quinn',   avatar: 'https://i.pravatar.cc/150?img=36' },
  { id: 's6', handle: 'marcovega',    avatar: 'https://i.pravatar.cc/150?img=52' },
  { id: 's7', handle: 'suri.park',    avatar: 'https://i.pravatar.cc/150?img=38' },
];

const StoriesBar: React.FC = () => {
  const { user } = useAppSelector((s) => s.auth);
  const [seen, setSeen] = useState<Set<string>>(new Set(['s3', 's5']));

  return (
    <div className="ig-stories-bar">
      {/* Your Story */}
      <div className="ig-story-item">
        <div className="ig-story-ring ig-story-own">
          <img
            src={user?.avatar || 'https://i.pravatar.cc/150?img=1'}
            alt="Your story"
            className="ig-story-avatar"
          />
          <span className="ig-story-plus"><FaPlus /></span>
        </div>
        <span className="ig-story-label">Your story</span>
      </div>

      {STORY_USERS.map((u) => (
        <div
          key={u.id}
          className="ig-story-item"
          onClick={() => setSeen((prev) => new Set(prev).add(u.id))}
        >
          <div className={`ig-story-ring${seen.has(u.id) ? ' seen' : ''}`}>
            <img src={u.avatar} alt={u.handle} className="ig-story-avatar" />
          </div>
          <span className="ig-story-label">{u.handle}</span>
        </div>
      ))}
    </div>
  );
};

export default StoriesBar;
