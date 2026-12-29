const EARTH_RADIUS_KM = 6371;

const toRadians = (degrees) => (degrees * Math.PI) / 180;
const toDegrees = (radians) => (radians * 180) / Math.PI;

/**
 * Compute great-circle distance in kilometers between two coordinates (Haversine).
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
};

/**
 * Calculate total length in kilometers of a polyline path [[lat, lng], ...].
 */
export const calculatePathDistance = (path = []) => {
  if (!Array.isArray(path) || path.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < path.length; i += 1) {
    total += calculateDistance(path[i - 1][0], path[i - 1][1], path[i][0], path[i][1]);
  }
  return total;
};

/**
 * Compute compass bearing in degrees (0-360) from point A to point B.
 */
export const calculateBearing = (lat1, lon1, lat2, lon2) => {
  const phi1 = toRadians(lat1);
  const phi2 = toRadians(lat2);
  const dLambda = toRadians(lon2 - lon1);

  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);

  return (toDegrees(Math.atan2(y, x)) + 360) % 360;
};

/**
 * Interpolate a position and heading along a polyline for normalized progress in [0, 1].
 */
export const interpolateAlongPath = (path = [], progress = 0) => {
  if (!Array.isArray(path) || path.length === 0) {
    return { pos: [0, 0], heading: 0 };
  }
  if (path.length === 1) {
    return { pos: [...path[0]], heading: 0 };
  }

  const clamped = Math.max(0, Math.min(1, progress));
  const segmentLengths = [];
  let totalLength = 0;

  for (let i = 1; i < path.length; i += 1) {
    const length = calculateDistance(path[i - 1][0], path[i - 1][1], path[i][0], path[i][1]);
    segmentLengths.push(length);
    totalLength += length;
  }

  if (totalLength === 0) {
    return { pos: [...path[0]], heading: 0 };
  }

  const targetDist = clamped * totalLength;
  let traversed = 0;

  for (let i = 0; i < segmentLengths.length; i += 1) {
    const segLen = segmentLengths[i];
    if (traversed + segLen >= targetDist || i === segmentLengths.length - 1) {
      const localT = segLen > 0 ? (targetDist - traversed) / segLen : 0;
      const start = path[i];
      const end = path[i + 1];
      return {
        pos: [
          start[0] + (end[0] - start[0]) * localT,
          start[1] + (end[1] - start[1]) * localT,
        ],
        heading: calculateBearing(start[0], start[1], end[0], end[1]),
      };
    }
    traversed += segLen;
  }

  const last = path[path.length - 1];
  const prev = path[path.length - 2];
  return {
    pos: [...last],
    heading: calculateBearing(prev[0], prev[1], last[0], last[1]),
  };
};

/**
 * Find the nearest stop to a given [lat, lng] coordinate.
 */
export const findNearestStop = (pos, stops = []) => {
  if (!Array.isArray(pos) || pos.length < 2 || !Array.isArray(stops) || stops.length === 0) {
    return null;
  }

  let best = null;
  let bestDistance = Infinity;

  for (const stop of stops) {
    if (!Array.isArray(stop?.pos) || stop.pos.length < 2) continue;
    const distance = calculateDistance(pos[0], pos[1], stop.pos[0], stop.pos[1]);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = stop;
    }
  }

  return best ? { stop: best, distanceKm: bestDistance } : null;
};

/**
 * Estimate arrival time in minutes given remaining distance (km) and speed (km/h).
 */
export const estimateEtaMinutes = (distanceKm, speedKmh) => {
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) return 0;
  const effectiveSpeed = Number.isFinite(speedKmh) && speedKmh >= 5 ? speedKmh : 20;
  return Math.max(1, Math.round((distanceKm / effectiveSpeed) * 60));
};

/**
 * Format a date/timestamp as a localized time string.
 */
export const formatTime = (date) => {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

/**
 * Return a debounced wrapper with a .cancel() helper.
 */
export const debounce = (func, delay = 200) => {
  let timeoutId = null;
  const debounced = (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
  debounced.cancel = () => {
    clearTimeout(timeoutId);
    timeoutId = null;
  };
  return debounced;
};

/**
 * Escape a cell value safely for CSV export (prevents comma/quote breakage and formula injection).
 */
export const escapeCsvCell = (value) => {
  const raw = value == null ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
};
