import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchBuses } from '../services/api.js';
import { REFRESH_INTERVAL } from '../constants.js';

export const useBusLocation = (options = {}) => {
  const { intervalMs = REFRESH_INTERVAL, enabled = true } = options;
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const hasLoadedRef = useRef(false);
  const activeControllerRef = useRef(null);

  const load = useCallback(async () => {
    if (activeControllerRef.current) {
      activeControllerRef.current.abort();
    }
    const controller = new AbortController();
    activeControllerRef.current = controller;

    if (hasLoadedRef.current) {
      setIsRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const data = await fetchBuses({ signal: controller.signal });
      if (controller.signal.aborted) return;
      setBuses(Array.isArray(data) ? data : []);
      setError(null);
      setLastUpdated(new Date().toISOString());
      hasLoadedRef.current = true;
    } catch (err) {
      if (controller.signal.aborted || err.code === 'TIMEOUT_ERROR') {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
        return;
      }
      setError(err.message || 'Unable to load bus locations');
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return undefined;
    }

    load();
    const interval = setInterval(load, intervalMs);

    return () => {
      clearInterval(interval);
      if (activeControllerRef.current) {
        activeControllerRef.current.abort();
      }
    };
  }, [enabled, intervalMs, load]);

  const isStale = Boolean(error && hasLoadedRef.current);

  return { buses, loading, isRefreshing, error, lastUpdated, isStale, refresh: load };
};
