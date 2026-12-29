import { useCallback, useEffect, useRef, useState } from 'react';
import { DRIVER_GPS_INTERVAL_MS } from '../constants.js';
import { calculateDistance } from '../utils.js';
import { storage } from '../utils/storage.js';

/**
 * React state synchronized with localStorage via the safe storage utility.
 */
export const useLocalStorage = (key, initialValue) => {
  const [value, setValue] = useState(() => storage.get(key, initialValue));

  const setStoredValue = useCallback(
    (next) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? next(prev) : next;
        storage.set(key, resolved);
        return resolved;
      });
    },
    [key]
  );

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === `BusTracker_${key}`) {
        setValue(storage.get(key, initialValue));
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key, initialValue]);

  return [value, setStoredValue];
};

/**
 * Manage a driver GPS tracking session with optional browser Geolocation API support
 * and clean fallback to simulated updates.
 */
export const useDriverTracking = ({ bus, onLocationTick }) => {
  const [isTracking, setIsTracking] = useState(false);
  const [useRealGps, setUseRealGps] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [updatesSent, setUpdatesSent] = useState(0);
  const [gpsStatus, setGpsStatus] = useState('Ready');
  const [lastCoords, setLastCoords] = useState(bus?.pos || null);
  const [accuracy, setAccuracy] = useState(bus?.accuracy || 8);

  const lastCoordsRef = useRef(bus?.pos || null);
  const onTickRef = useRef(onLocationTick);
  onTickRef.current = onLocationTick;

  const pushUpdate = useCallback((coords, nextAccuracy, source) => {
    if (lastCoordsRef.current) {
      const delta = calculateDistance(
        lastCoordsRef.current[0],
        lastCoordsRef.current[1],
        coords[0],
        coords[1]
      );
      if (delta > 0.005 && delta < 5) {
        setDistanceKm((prev) => prev + delta);
      }
    }
    lastCoordsRef.current = coords;
    setLastCoords(coords);
    setAccuracy(nextAccuracy);
    setUpdatesSent((prev) => prev + 1);
    onTickRef.current?.(coords, nextAccuracy, source);
  }, []);

  useEffect(() => {
    if (!isTracking) return undefined;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isTracking]);

  useEffect(() => {
    if (!isTracking) {
      setGpsStatus('Ready');
      return undefined;
    }

    if (useRealGps && typeof navigator !== 'undefined' && navigator.geolocation) {
      setGpsStatus('Requesting device GPS…');
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const nextPos = [position.coords.latitude, position.coords.longitude];
          const acc = Math.round(position.coords.accuracy || 10);
          setGpsStatus('Device GPS active');
          pushUpdate(nextPos, acc, 'device-gps');
        },
        () => {
          setGpsStatus('GPS unavailable — using simulated feed');
          setUseRealGps(false);
        },
        { enableHighAccuracy: true, maximumAge: 3000, timeout: 8000 }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }

    setGpsStatus('Simulated GPS active');
    const interval = setInterval(() => {
      const base = lastCoordsRef.current || bus?.pos || [28.6762, 77.4525];
      const nextPos = [
        base[0] + (Math.random() - 0.45) * 0.0025,
        base[1] + (Math.random() - 0.45) * 0.0025,
      ];
      pushUpdate(nextPos, Math.round(6 + Math.random() * 6), 'simulated');
    }, DRIVER_GPS_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [isTracking, useRealGps, bus?.pos, pushUpdate]);

  const startTracking = useCallback(() => {
    lastCoordsRef.current = bus?.pos || null;
    setElapsedSeconds(0);
    setDistanceKm(0);
    setUpdatesSent(0);
    setIsTracking(true);
    pushUpdate(bus?.pos || [28.6762, 77.4525], bus?.accuracy || 8, useRealGps ? 'device-gps' : 'simulated');
  }, [bus?.pos, bus?.accuracy, useRealGps, pushUpdate]);

  const stopTracking = useCallback(() => {
    setIsTracking(false);
  }, []);

  const toggleTracking = useCallback(() => {
    if (isTracking) stopTracking();
    else startTracking();
  }, [isTracking, startTracking, stopTracking]);

  return {
    isTracking,
    useRealGps,
    setUseRealGps,
    elapsedSeconds,
    distanceKm,
    updatesSent,
    gpsStatus,
    lastCoords,
    accuracy,
    startTracking,
    stopTracking,
    toggleTracking,
  };
};
