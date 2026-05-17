import React from 'react';

// Animated placeholder shown while a post is loading
export const PostSkeleton: React.FC = () => (
  <article className="ig-post">
    {/* Header */}
    <div className="ig-post-header">
      <div className={`ig-skeleton ig-skel-circle`} />
      <div style={{ flex: 1 }}>
        <div className={`ig-skeleton ig-skel-line mb-1`} style={{ width: '40%' }} />
        <div className={`ig-skeleton ig-skel-line`} style={{ width: '25%' }} />
      </div>
    </div>
    {/* Image placeholder */}
    <div className={`ig-skeleton ig-skel-image`} />
    {/* Actions + text */}
    <div className="p-3">
      <div className={`ig-skeleton ig-skel-line mb-2`} style={{ width: '30%' }} />
      <div className={`ig-skeleton ig-skel-line mb-1`} />
      <div className={`ig-skeleton ig-skel-line`} style={{ width: '70%' }} />
    </div>
  </article>
);
