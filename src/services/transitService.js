import { fetchAlerts, fetchBuses, fetchBusRoutes, isApiConfigured } from './api.js';
import { INITIAL_ALERTS, INITIAL_BUSES, INITIAL_ROUTES, INITIAL_STOPS } from '../data/transitData.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('transitService');

/**
 * Load initial transit snapshot from the remote API when configured,
 * falling back cleanly to bundled demo data for offline/standalone use.
 */
export const loadTransitSnapshot = async (options = {}) => {
  if (!isApiConfigured()) {
    return {
      source: 'simulated',
      buses: INITIAL_BUSES,
      routes: INITIAL_ROUTES,
      stops: INITIAL_STOPS,
      alerts: INITIAL_ALERTS,
    };
  }

  try {
    const [buses, routes, alerts] = await Promise.all([
      fetchBuses(options),
      fetchBusRoutes(options),
      fetchAlerts(options).catch(() => INITIAL_ALERTS),
    ]);

    return {
      source: 'api',
      buses: Array.isArray(buses) && buses.length > 0 ? buses : INITIAL_BUSES,
      routes: routes && typeof routes === 'object' ? routes : INITIAL_ROUTES,
      stops: INITIAL_STOPS,
      alerts: Array.isArray(alerts) ? alerts : INITIAL_ALERTS,
    };
  } catch (error) {
    logger.warn('Backend unavailable; falling back to simulated data', error.message);
    return {
      source: 'simulated',
      buses: INITIAL_BUSES,
      routes: INITIAL_ROUTES,
      stops: INITIAL_STOPS,
      alerts: INITIAL_ALERTS,
    };
  }
};
