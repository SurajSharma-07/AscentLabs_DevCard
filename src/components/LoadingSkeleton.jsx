import React from 'react';

export default function LoadingSkeleton({ username }) {
  return (
    <div
      className="dashboard-grid"
      role="status"
      aria-live="polite"
      aria-label={`Loading GitHub data for ${username}`}
    >
      <div className="top-row-grid">
        <div className="card skeleton-card">
          <div className="skeleton-profile-head">
            <div className="skeleton skeleton-avatar" />
            <div className="skeleton-lines">
              <div className="skeleton skeleton-title" />
              <div className="skeleton skeleton-sub" />
              <div className="skeleton skeleton-text" />
            </div>
          </div>
          <div className="skeleton-stats">
            <div className="skeleton skeleton-stat" />
            <div className="skeleton skeleton-stat" />
            <div className="skeleton skeleton-stat" />
            <div className="skeleton skeleton-stat" />
          </div>
        </div>

        <div className="card skeleton-card">
          <div className="skeleton skeleton-title" />
          <div className="skeleton-chart-row">
            <div className="skeleton skeleton-donut" />
            <div className="skeleton-lines">
              <div className="skeleton skeleton-text" />
              <div className="skeleton skeleton-text" />
              <div className="skeleton skeleton-text" />
              <div className="skeleton skeleton-text" />
            </div>
          </div>
        </div>
      </div>

      <div className="card skeleton-card">
        <div className="skeleton skeleton-title" />
        <div className="repo-grid">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="skeleton skeleton-repo" />
          ))}
        </div>
      </div>
    </div>
  );
}
