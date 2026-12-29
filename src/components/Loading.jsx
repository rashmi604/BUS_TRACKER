import React from 'react';
import '../styles/loading.css';

export const Loading = ({ message = 'Loading live fleet data...', size = 'md' }) => (
  <div className={`loading-container loading-${size}`} role="status" aria-live="polite">
    <div className="spinner" aria-hidden="true" />
    <p>{message}</p>
  </div>
);

export const SkeletonLoader = ({ count = 3, label = 'Loading content' }) => (
  <div className="skeleton-loader" role="status" aria-label={label}>
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="skeleton-item" aria-hidden="true">
        <div className="skeleton-line" />
        <div className="skeleton-line short" />
      </div>
    ))}
  </div>
);
