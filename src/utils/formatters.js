/**
 * Format ETA in minutes as a compact readable label.
 */
export const formatEta = (minutes) => {
  if (!Number.isFinite(minutes) || minutes < 0) return '—';
  if (minutes === 0) return 'Arriving';
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const hours = Math.floor(minutes / 60);
  const rem = Math.round(minutes % 60);
  return rem > 0 ? `${hours}h ${rem}m` : `${hours}h`;
};

/**
 * Format speed in km/h.
 */
export const formatSpeed = (speed) => {
  if (!Number.isFinite(speed) || speed < 0) return '—';
  return `${Math.round(speed)} km/h`;
};

/**
 * Format distance cleanly in meters or kilometers.
 */
export const formatDistance = (distanceKm) => {
  if (!Number.isFinite(distanceKm) || distanceKm < 0) return '—';
  if (distanceKm < 1) return `${Math.round(distanceKm * 1000)} m`;
  return `${distanceKm.toFixed(1)} km`;
};

/**
 * Format delay minutes as status text.
 */
export const formatDelay = (delayMinutes) => {
  if (!Number.isFinite(delayMinutes) || delayMinutes <= 0) return '—';
  return `+${Math.round(delayMinutes)} min`;
};

/**
 * Format coordinates to fixed precision.
 */
export const formatCoordinates = (lat, lng, precision = 4) => {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return '—';
  return `${lat.toFixed(precision)}, ${lng.toFixed(precision)}`;
};

/**
 * Classify occupancy percentage for UI coloring and badges.
 */
export const getOccupancyLevel = (occupancy) => {
  if (!Number.isFinite(occupancy)) return 'unknown';
  if (occupancy >= 80) return 'high';
  if (occupancy >= 55) return 'moderate';
  return 'low';
};

/**
 * Format elapsed seconds as mm:ss or hh:mm:ss.
 */
export const formatDuration = (totalSeconds) => {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hours > 0 ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
};

/**
 * Format timestamp into a concise relative phrase.
 */
export const formatRelativeTime = (timestamp, nowMs = Date.now()) => {
  const timeMs = new Date(timestamp).getTime();
  if (Number.isNaN(timeMs)) return '—';
  const diffSec = Math.max(0, Math.round((nowMs - timeMs) / 1000));
  if (diffSec < 5) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.round(diffMin / 60);
  return `${diffHours}h ago`;
};
