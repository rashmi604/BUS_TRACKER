import React from 'react';

export const StatCard = ({ value, label, icon, accent = false }) => (
  <div className={`stat ${accent ? 'stat-accent' : ''}`}>
    <span aria-hidden="true">{icon}</span>
    <div>
      <b>{value}</b>
      <small>{label}</small>
    </div>
  </div>
);

export const FeatureCard = ({ icon, title, text }) => (
  <article className="feature">
    <span aria-hidden="true">{icon}</span>
    <div>
      <b>{title}</b>
      <p>{text}</p>
    </div>
  </article>
);

export const MetricTile = ({ label, value, sublabel }) => (
  <div className="metric-tile">
    <small>{label}</small>
    <b>{value}</b>
    {sublabel && <span className="metric-sub">{sublabel}</span>}
  </div>
);

export const InfoCard = ({ title, text, icon = '✓' }) => (
  <div className="info">
    <span aria-hidden="true">{icon}</span>
    <div>
      <b>{title}</b>
      <p>{text}</p>
    </div>
  </div>
);
