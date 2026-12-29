import React from 'react';
import { getOccupancyLevel } from '../utils/formatters.js';

export const StatusBadge = ({ status = 'On Time' }) => {
  const normalized = String(status).toLowerCase();
  const variant = normalized.includes('delay')
    ? 'warn'
    : normalized.includes('offline') || normalized.includes('inactive')
      ? 'inactive'
      : 'active';

  return <span className={`status ${variant}`}>{status}</span>;
};

export const OccupancyBar = ({ occupancy = 0, label = 'Occupancy' }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(occupancy || 0)));
  const level = getOccupancyLevel(clamped);
  const fillClass = level === 'high' ? 'high' : level === 'moderate' ? 'mid' : 'low';

  return (
    <div className="occupancy-meter" aria-label={`${label} ${clamped}%`}>
      <div className="occupancy-head">
        <span>{label}</span>
        <strong>{clamped}%</strong>
      </div>
      <div className="occupancy-track">
        <div className={`occupancy-fill ${fillClass}`} style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
};
