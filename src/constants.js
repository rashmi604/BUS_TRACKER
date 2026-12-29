const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

const parseNumber = (value, fallback) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

// Map constants
export const DEFAULT_MAP_CENTER = [
  parseNumber(env.VITE_MAP_CENTER_LAT, 28.662),
  parseNumber(env.VITE_MAP_CENTER_LNG, 77.42),
];
export const DEFAULT_ZOOM_LEVEL = parseNumber(env.VITE_MAP_ZOOM_LEVEL, 12);
export const MIN_ZOOM_LEVEL = 8;
export const MAX_ZOOM_LEVEL = 18;

export const TILE_LAYERS = {
  light: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
  },
};

// API & refresh constants
export const API_TIMEOUT = parseNumber(env.VITE_API_TIMEOUT, 5000);
export const REFRESH_INTERVAL = 4000;
export const SIMULATION_INTERVAL_MS = 3000;
export const DRIVER_GPS_INTERVAL_MS = 5000;

// Feature flags
export const ENABLE_ANALYTICS = env.VITE_ENABLE_ANALYTICS !== 'false';
export const ENABLE_NOTIFICATIONS = env.VITE_ENABLE_NOTIFICATIONS === 'true';

// Bus status enum
export const BUS_STATUS = {
  ON_TIME: 'On Time',
  DELAYED: 'Delayed',
  OFFLINE: 'Offline',
};

// Route styling defaults
export const ROUTE_COLORS = {
  R1: '#536dfe',
  R2: '#18b985',
  R3: '#ff9d42',
  R4: '#9b5de5',
};

// Storage keys (prefixed automatically by storage utility)
export const STORAGE_KEYS = {
  FAVOURITE_STOPS: 'favourite_stops',
  ALERTS_ENABLED: 'alerts_enabled',
  THEME: 'theme',
  SELECTED_BUS: 'selected_bus',
  SELECTED_ROUTE: 'selected_route',
  LOCATION_LOGS: 'location_logs',
  READ_ALERT_IDS: 'read_alert_ids',
};

// Bus marker defaults
export const BUS_ICON_SIZE = 44;
export const BUS_ICON_URL = '/icons/bus-marker.png';

// UI navigation pages
export const APP_PAGES = [
  { id: 'dashboard', label: 'Live Map', title: 'Live Map' },
  { id: 'driver', label: 'Driver App', title: 'Driver Console' },
  { id: 'admin', label: 'Admin View', title: 'Admin Dashboard' },
  { id: 'about', label: 'Project', title: 'About BusKr' },
];
