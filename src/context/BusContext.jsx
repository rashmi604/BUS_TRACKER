import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_MAP_CENTER,
  DEFAULT_ZOOM_LEVEL,
  SIMULATION_INTERVAL_MS,
  STORAGE_KEYS,
} from '../constants.js';
import { INITIAL_ALERTS, INITIAL_BUSES, INITIAL_LOGS, INITIAL_ROUTES, INITIAL_STOPS } from '../data/transitData.js';
import { computeFleetSummary, createLocationLogEntry, stepFleet } from '../services/simulationService.js';
import { loadTransitSnapshot } from '../services/transitService.js';
import { findNearestStop } from '../utils.js';
import { storage } from '../utils/storage.js';

export const BusContext = createContext(null);

const resolveInitialTheme = () => {
  const saved = storage.get(STORAGE_KEYS.THEME, null);
  if (saved === 'dark' || saved === 'light') return saved;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
};

export const BusProvider = ({ children }) => {
  const [buses, setBuses] = useState(INITIAL_BUSES);
  const [routes, setRoutes] = useState(INITIAL_ROUTES);
  const [stops, setStops] = useState(INITIAL_STOPS);
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [dataSource, setDataSource] = useState('simulated');
  const [loading, setLoading] = useState(false);

  const [selectedBusId, setSelectedBusId] = useState(() =>
    storage.get(STORAGE_KEYS.SELECTED_BUS, INITIAL_BUSES[0].id)
  );
  const [selectedRouteId, setSelectedRouteId] = useState(() =>
    storage.get(STORAGE_KEYS.SELECTED_ROUTE, 'R1')
  );
  const [mapCenter, setMapCenter] = useState(DEFAULT_MAP_CENTER);
  const [mapZoom, setMapZoom] = useState(DEFAULT_ZOOM_LEVEL);
  const [flyTarget, setFlyTarget] = useState(null);

  const [favouriteStops, setFavouriteStops] = useState(() =>
    storage.get(STORAGE_KEYS.FAVOURITE_STOPS, ['ABES Engineering College'])
  );
  const [alertsEnabled, setAlertsEnabled] = useState(() =>
    storage.get(STORAGE_KEYS.ALERTS_ENABLED, true)
  );
  const [readAlertIds, setReadAlertIds] = useState(() =>
    storage.get(STORAGE_KEYS.READ_ALERT_IDS, [])
  );
  const [theme, setTheme] = useState(resolveInitialTheme);
  const [simulationPaused, setSimulationPaused] = useState(false);
  const [locationLogs, setLocationLogs] = useState(() =>
    storage.get(STORAGE_KEYS.LOCATION_LOGS, INITIAL_LOGS)
  );
  const [lastUpdated, setLastUpdated] = useState(() => new Date().toISOString());

  // Sync theme attribute to document root and persist preference
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
    storage.set(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  // Persist user preferences
  useEffect(() => {
    storage.set(STORAGE_KEYS.FAVOURITE_STOPS, favouriteStops);
  }, [favouriteStops]);

  useEffect(() => {
    storage.set(STORAGE_KEYS.ALERTS_ENABLED, alertsEnabled);
  }, [alertsEnabled]);

  useEffect(() => {
    storage.set(STORAGE_KEYS.READ_ALERT_IDS, readAlertIds);
  }, [readAlertIds]);

  useEffect(() => {
    storage.set(STORAGE_KEYS.SELECTED_BUS, selectedBusId);
  }, [selectedBusId]);

  useEffect(() => {
    storage.set(STORAGE_KEYS.SELECTED_ROUTE, selectedRouteId);
  }, [selectedRouteId]);

  useEffect(() => {
    storage.set(STORAGE_KEYS.LOCATION_LOGS, locationLogs.slice(0, 60));
  }, [locationLogs]);

  // Attempt remote API load on mount when configured
  const refreshFleet = useCallback(async () => {
    setLoading(true);
    try {
      const snapshot = await loadTransitSnapshot();
      setDataSource(snapshot.source);
      setRoutes(snapshot.routes);
      setStops(snapshot.stops);
      setAlerts(snapshot.alerts);
      if (snapshot.source === 'api') {
        setBuses(snapshot.buses);
      } else {
        setBuses((prev) => stepFleet(prev, snapshot.routes, snapshot.stops));
      }
      setLastUpdated(new Date().toISOString());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    loadTransitSnapshot().then((snapshot) => {
      if (!active) return;
      setDataSource(snapshot.source);
      setBuses(snapshot.buses);
      setRoutes(snapshot.routes);
      setStops(snapshot.stops);
      setAlerts(snapshot.alerts);
      setLastUpdated(new Date().toISOString());
    });
    return () => {
      active = false;
    };
  }, []);

  // Live fleet simulation loop
  useEffect(() => {
    if (simulationPaused || dataSource !== 'simulated') return undefined;
    const timer = setInterval(() => {
      setBuses((prev) => stepFleet(prev, routes, stops));
      setLastUpdated(new Date().toISOString());
    }, SIMULATION_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [simulationPaused, dataSource, routes, stops]);

  const selectedBus = useMemo(
    () => buses.find((b) => b.id === selectedBusId) || buses[0] || null,
    [buses, selectedBusId]
  );

  const selectedRoute = useMemo(
    () => routes[selectedRouteId] || Object.values(routes)[0] || null,
    [routes, selectedRouteId]
  );

  const summary = useMemo(() => computeFleetSummary(buses, routes), [buses, routes]);

  const unreadAlertCount = useMemo(
    () => alerts.filter((a) => !readAlertIds.includes(a.id)).length,
    [alerts, readAlertIds]
  );

  const selectBus = useCallback(
    (busOrId, shouldFocusMap = true) => {
      const id = typeof busOrId === 'string' ? busOrId : busOrId?.id;
      const target = buses.find((b) => b.id === id);
      if (!target) return;
      setSelectedBusId(target.id);
      setSelectedRouteId(target.route);
      if (shouldFocusMap && target.pos) {
        setFlyTarget({ pos: target.pos, zoom: 13, ts: Date.now() });
      }
    },
    [buses]
  );

  const selectRoute = useCallback(
    (routeOrId) => {
      const id = typeof routeOrId === 'string' ? routeOrId : routeOrId?.id;
      const route = routes[id];
      if (!route) return;
      setSelectedRouteId(id);
      const busOnRoute = buses.find((b) => b.route === id);
      if (busOnRoute) {
        setSelectedBusId(busOnRoute.id);
        setFlyTarget({ pos: busOnRoute.pos, zoom: 13, ts: Date.now() });
      } else if (route.path?.length) {
        setFlyTarget({ pos: route.path[0], zoom: 12, ts: Date.now() });
      }
    },
    [routes, buses]
  );

  const focusStop = useCallback(
    (stopName) => {
      const match = stops.find((s) => s.name === stopName);
      if (match?.pos) {
        setFlyTarget({ pos: match.pos, zoom: 14, ts: Date.now() });
      }
    },
    [stops]
  );

  const recenterMap = useCallback(() => {
    setFlyTarget({ pos: DEFAULT_MAP_CENTER, zoom: DEFAULT_ZOOM_LEVEL, ts: Date.now() });
  }, []);

  const toggleFavouriteStop = useCallback((stopName) => {
    if (!stopName) return false;
    let added = false;
    setFavouriteStops((prev) => {
      if (prev.includes(stopName)) {
        added = false;
        return prev.filter((name) => name !== stopName);
      }
      added = true;
      return [...prev, stopName];
    });
    return added;
  }, []);

  const updateBusRoute = useCallback((busId, newRouteId) => {
    setBuses((prev) =>
      prev.map((bus) => (bus.id === busId ? { ...bus, route: newRouteId } : bus))
    );
  }, []);

  const recordLocationLog = useCallback(
    (busId, coords, accuracy = 8, source = 'simulated') => {
      const bus = buses.find((b) => b.id === busId) || buses[0];
      if (!bus) return null;
      const pos = Array.isArray(coords) ? coords : bus.pos;
      const nearest = findNearestStop(pos, stops);
      const entry = createLocationLogEntry(
        { ...bus, pos, accuracy },
        nearest?.stop?.name || null,
        source
      );
      setLocationLogs((prev) => [entry, ...prev].slice(0, 60));
      setBuses((prev) =>
        prev.map((item) =>
          item.id === bus.id
            ? {
                ...item,
                pos,
                accuracy,
                nearestStop: nearest?.stop?.name || item.nearestStop,
                lastUpdate: new Date().toISOString(),
              }
            : item
        )
      );
      setLastUpdated(new Date().toISOString());
      return entry;
    },
    [buses, stops]
  );

  const clearLocationLogs = useCallback(() => {
    setLocationLogs([]);
  }, []);

  const markAlertRead = useCallback((alertId) => {
    setReadAlertIds((prev) => (prev.includes(alertId) ? prev : [...prev, alertId]));
  }, []);

  const markAllAlertsRead = useCallback(() => {
    setReadAlertIds(alerts.map((a) => a.id));
  }, [alerts]);

  const dismissAlert = useCallback((alertId) => {
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleSimulation = useCallback(() => {
    setSimulationPaused((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({
      buses,
      routes,
      stops,
      alerts,
      dataSource,
      loading,
      summary,
      selectedBus,
      selectedBusId,
      selectedRoute,
      selectedRouteId,
      mapCenter,
      mapZoom,
      flyTarget,
      favouriteStops,
      alertsEnabled,
      readAlertIds,
      unreadAlertCount,
      theme,
      simulationPaused,
      locationLogs,
      lastUpdated,
      setMapCenter,
      setMapZoom,
      setAlertsEnabled,
      selectBus,
      selectRoute,
      focusStop,
      recenterMap,
      toggleFavouriteStop,
      updateBusRoute,
      recordLocationLog,
      clearLocationLogs,
      markAlertRead,
      markAllAlertsRead,
      dismissAlert,
      toggleTheme,
      toggleSimulation,
      refreshFleet,
      // Backward-compatible aliases
      updateSelectedBus: selectBus,
      updateSelectedRoute: selectRoute,
    }),
    [
      buses,
      routes,
      stops,
      alerts,
      dataSource,
      loading,
      summary,
      selectedBus,
      selectedBusId,
      selectedRoute,
      selectedRouteId,
      mapCenter,
      mapZoom,
      flyTarget,
      favouriteStops,
      alertsEnabled,
      readAlertIds,
      unreadAlertCount,
      theme,
      simulationPaused,
      locationLogs,
      lastUpdated,
      selectBus,
      selectRoute,
      focusStop,
      recenterMap,
      toggleFavouriteStop,
      updateBusRoute,
      recordLocationLog,
      clearLocationLogs,
      markAlertRead,
      markAllAlertsRead,
      dismissAlert,
      toggleTheme,
      toggleSimulation,
      refreshFleet,
    ]
  );

  return <BusContext.Provider value={value}>{children}</BusContext.Provider>;
};

export const useBusContext = () => {
  const ctx = useContext(BusContext);
  if (!ctx) {
    throw new Error('useBusContext must be used inside a BusProvider');
  }
  return ctx;
};
