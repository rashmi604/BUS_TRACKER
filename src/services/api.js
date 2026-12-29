const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

const API_BASE_URL = (env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const DEFAULT_TIMEOUT_MS = Number(env.VITE_API_TIMEOUT) || 5000;

/**
 * Check whether a backend API base URL has been configured.
 * @returns {boolean}
 */
export const isApiConfigured = () => Boolean(API_BASE_URL);

/**
 * Perform a fetch request with an AbortController timeout and JSON parsing.
 * @param {string} path
 * @param {RequestInit & { timeout?: number, baseUrl?: string }} [options]
 * @returns {Promise<any>}
 */
export const requestJson = async (path, options = {}) => {
  const { timeout = DEFAULT_TIMEOUT_MS, baseUrl = API_BASE_URL, headers, ...rest } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
    const response = await fetch(url, {
      ...rest,
      headers: {
        Accept: 'application/json',
        ...headers,
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      const error = new Error(`HTTP ${response.status}: ${response.statusText || 'Request failed'}`);
      error.statusCode = response.status;
      throw error;
    }

    if (response.status === 204) {
      return null;
    }

    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') {
      const timeoutError = new Error(`Request timed out after ${timeout}ms`);
      timeoutError.code = 'TIMEOUT_ERROR';
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
};

/**
 * Fetch the live list of buses from the configured API.
 * @param {RequestInit & { timeout?: number, baseUrl?: string }} [options]
 */
export const fetchBuses = (options) => requestJson('/api/buses', options);

/**
 * Fetch available transit routes from the configured API.
 * @param {RequestInit & { timeout?: number, baseUrl?: string }} [options]
 */
export const fetchBusRoutes = (options) => requestJson('/api/routes', options);

/**
 * Fetch active service alerts from the configured API.
 * @param {RequestInit & { timeout?: number, baseUrl?: string }} [options]
 */
export const fetchAlerts = (options) => requestJson('/api/alerts', options);

/**
 * Publish an updated GPS location for a bus.
 * @param {string} busId
 * @param {{ lat: number, lng: number, speed?: number, accuracy?: number, timestamp?: string }} location
 * @param {RequestInit & { timeout?: number, baseUrl?: string }} [options]
 */
export const updateBusLocation = (busId, location, options = {}) => {
  const safeId = encodeURIComponent(String(busId));
  return requestJson(`/api/buses/${safeId}/location`, {
    ...options,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    body: JSON.stringify(location),
  });
};
