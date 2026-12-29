import { calculateDistance, estimateEtaMinutes } from '../utils.js';

const normalizeText = (value) => String(value || '').trim().toLowerCase();

const findStopByName = (name, stops = []) => {
  const target = normalizeText(name);
  if (!target || target === 'current location') return null;
  return (
    stops.find((s) => normalizeText(s.name) === target) ||
    stops.find((s) => normalizeText(s.name).includes(target)) ||
    null
  );
};

const routeServesStop = (route, stopName) => {
  const target = normalizeText(stopName);
  if (!target) return false;
  if (Array.isArray(route.stops)) {
    if (route.stops.some((s) => normalizeText(s).includes(target) || target.includes(normalizeText(s)))) {
      return true;
    }
  }
  return normalizeText(route.name).includes(target);
};

const distanceToRoutePath = (stopPos, path = []) => {
  if (!Array.isArray(stopPos) || !Array.isArray(path) || path.length === 0) return Infinity;
  let min = Infinity;
  for (const point of path) {
    const dist = calculateDistance(stopPos[0], stopPos[1], point[0], point[1]);
    if (dist < min) min = dist;
  }
  return min;
};

/**
 * Rank routes serving the requested origin and destination stops.
 * Returns matched options ordered by match quality and live ETA.
 */
export const findBestRoutes = (fromName, toName, routes = {}, stops = [], buses = []) => {
  const routeList = Object.values(routes);
  if (routeList.length === 0) return [];

  const fromStop = findStopByName(fromName, stops);
  const toStop = findStopByName(toName, stops);
  const useCurrentLocation = normalizeText(fromName) === 'current location' || !fromName;

  const ranked = routeList.map((route) => {
    const activeBuses = buses.filter((b) => b.route === route.id && b.status !== 'Offline');
    const fastestBus = activeBuses.reduce(
      (best, bus) => (!best || (bus.etaMinutes ?? Infinity) < (best.etaMinutes ?? Infinity) ? bus : best),
      null
    );

    const matchesFrom = useCurrentLocation || routeServesStop(route, fromStop?.name || fromName);
    const matchesTo = !toName || routeServesStop(route, toStop?.name || toName);

    let score = 0;
    if (matchesFrom && matchesTo) score += 100;
    else if (matchesTo) score += 60;
    else if (matchesFrom) score += 30;

    if (toStop) {
      const distKm = distanceToRoutePath(toStop.pos, route.path);
      score += Math.max(0, 20 - distKm * 3);
    }

    const etaMinutes = fastestBus?.etaMinutes ?? route.eta ?? estimateEtaMinutes(route.distance || 5, 24);
    const delayPenalty = fastestBus?.delayMinutes ?? 0;
    score -= delayPenalty * 1.5;

    return {
      routeId: route.id,
      route,
      activeBusCount: activeBuses.length,
      recommendedBus: fastestBus,
      etaMinutes,
      delayMinutes: delayPenalty,
      directMatch: matchesFrom && matchesTo,
      score,
    };
  });

  return ranked.sort((a, b) => b.score - a.score || a.etaMinutes - b.etaMinutes);
};

/**
 * Suggest the fastest alternate route when the current route is delayed.
 */
export const findAlternateRoute = (currentRouteId, routes = {}, buses = []) => {
  const candidates = Object.values(routes).filter((r) => r.id !== currentRouteId);
  if (candidates.length === 0) return null;

  return candidates
    .map((route) => {
      const routeBuses = buses.filter((b) => b.route === route.id && b.status !== 'Offline');
      const onTimeBus = routeBuses.find((b) => b.status === 'On Time') || routeBuses[0] || null;
      return {
        route,
        bus: onTimeBus,
        etaMinutes: onTimeBus?.etaMinutes ?? route.eta ?? 10,
        isOnTime: Boolean(onTimeBus && onTimeBus.status === 'On Time'),
      };
    })
    .sort((a, b) => {
      if (a.isOnTime !== b.isOnTime) return a.isOnTime ? -1 : 1;
      return a.etaMinutes - b.etaMinutes;
    })[0];
};
