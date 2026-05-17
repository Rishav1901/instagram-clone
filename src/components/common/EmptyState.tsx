import React from 'react';

interface EmptyStateProps {
  title:       string;
  description: string;
  icon?:       React.ReactNode;
  action?:     React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, icon, action }) => (
  <div className="ig-empty">
    {icon && <div className="ig-empty-icon">{icon}</div>}
    <p className="ig-empty-title">{title}</p>
    <p className="ig-empty-desc">{description}</p>
    {action && <div style={{ marginTop: 16 }}>{action}</div>}
  </div>
);
