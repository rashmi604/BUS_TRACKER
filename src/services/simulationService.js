import { BUS_STATUS } from '../constants.js';
import {
  calculatePathDistance,
  estimateEtaMinutes,
  findNearestStop,
  interpolateAlongPath,
} from '../utils.js';
import { formatDelay } from '../utils/formatters.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/**
 * Advance every active bus one step along its route polyline.
 * Pass a custom rng (() => number in [0, 1)) for deterministic unit tests.
 */
export const stepFleet = (buses = [], routes = {}, stops = [], options = {}) => {
  const {
    stepDelta = 0.045,
    rng = Math.random,
    now = new Date().toISOString(),
  } = options;

  return buses.map((bus) => {
    const route = routes[bus.route];
    if (!route || !Array.isArray(route.path) || route.path.length < 2) {
      return bus;
    }

    const currentProgress = Number.isFinite(bus.progress) ? bus.progress : 0;
    let direction = bus.direction === -1 ? -1 : 1;
    let nextProgress = currentProgress + direction * stepDelta;

    if (nextProgress >= 1) {
      nextProgress = 1 - (nextProgress - 1);
      direction = -1;
    } else if (nextProgress <= 0) {
      nextProgress = Math.abs(nextProgress);
      direction = 1;
    }
    nextProgress = clamp(nextProgress, 0, 1);

    const { pos, heading } = interpolateAlongPath(route.path, nextProgress);
    const adjustedHeading = direction === -1 ? (heading + 180) % 360 : heading;

    const speedJitter = Math.round((rng() - 0.5) * 6);
    const speed = clamp((bus.speed || 26) + speedJitter, 14, 42);

    const routeDistance = route.distance || calculatePathDistance(route.path) || 5;
    const remainingRatio = direction === 1 ? 1 - nextProgress : nextProgress;
    const etaMinutes = Math.max(1, estimateEtaMinutes(routeDistance * remainingRatio, speed));

    const capacity = bus.capacity || 40;
    const seatDelta = Math.round((rng() - 0.5) * 4);
    const seats = clamp((bus.seats ?? 15) + seatDelta, 0, capacity);
    const occupancy = Math.round(((capacity - seats) / capacity) * 100);

    const delayMinutes = bus.delayMinutes ?? 0;
    const status = delayMinutes >= 3 ? BUS_STATUS.DELAYED : BUS_STATUS.ON_TIME;
    const nearest = findNearestStop(pos, stops);

    return {
      ...bus,
      pos,
      progress: Number(nextProgress.toFixed(4)),
      direction,
      heading: Math.round(adjustedHeading),
      speed,
      seats,
      occupancy,
      etaMinutes,
      status,
      delay: formatDelay(delayMinutes),
      nearestStop: nearest?.stop?.name || bus.nearestStop || null,
      accuracy: Math.max(4, Math.min(18, Math.round(6 + rng() * 6))),
      lastUpdate: now,
    };
  });
};

/**
 * Create a structured GPS log entry for driver activity feed and CSV export.
 */
export const createLocationLogEntry = (bus, nearestStopName = null, source = 'simulated') => {
  const now = new Date();
  return {
    id: `log-${bus.id}-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
    busId: bus.id,
    time: now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }),
    lat: Number((bus.pos?.[0] ?? 0).toFixed(5)),
    lng: Number((bus.pos?.[1] ?? 0).toFixed(5)),
    accuracy: bus.accuracy ?? 8,
    speed: bus.speed ?? 0,
    nearestStop: nearestStopName || bus.nearestStop || 'In transit',
    source,
  };
};

/**
 * Aggregate live fleet metrics for dashboards and admin views.
 */
export const computeFleetSummary = (buses = [], routes = {}) => {
  const totalBuses = buses.length;
  const activeBuses = buses.filter((b) => b.status !== BUS_STATUS.OFFLINE).length;
  const onTimeCount = buses.filter((b) => b.status === BUS_STATUS.ON_TIME).length;
  const delayedCount = buses.filter((b) => b.status === BUS_STATUS.DELAYED).length;

  const avgEta =
    totalBuses > 0
      ? Math.round(buses.reduce((sum, b) => sum + (b.etaMinutes ?? 0), 0) / totalBuses)
      : 0;
  const avgDelay =
    totalBuses > 0
      ? Number(
          (buses.reduce((sum, b) => sum + (b.delayMinutes ?? 0), 0) / totalBuses).toFixed(1)
        )
      : 0;
  const avgSpeed =
    totalBuses > 0
      ? Math.round(buses.reduce((sum, b) => sum + (b.speed ?? 0), 0) / totalBuses)
      : 0;
  const avgOccupancy =
    totalBuses > 0
      ? Math.round(buses.reduce((sum, b) => sum + (b.occupancy ?? 0), 0) / totalBuses)
      : 0;

  return {
    totalBuses,
    activeBuses,
    routeCount: Object.keys(routes).length,
    onTimeCount,
    delayedCount,
    onTimeRate: totalBuses > 0 ? Math.round((onTimeCount / totalBuses) * 100) : 100,
    avgEta,
    avgDelay,
    avgSpeed,
    avgOccupancy,
  };
};
