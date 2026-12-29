# BusKr — Smart Bus Tracker

A real-time public bus tracking dashboard built with **React 18**, **Vite**, and **Leaflet / OpenStreetMap**. Track live bus positions, plan journeys between stops, toggle dark mode, transmit GPS logs from the Driver Console, and monitor the fleet from the Admin Dashboard.

## Features

- **Live Network Map**: Interactive Leaflet map with OpenStreetMap (light) and CARTO (dark) tile layers, route polylines, directional bus markers, route filter pills, stop tooltips, and one-click recentering.
- **Live Fleet Simulation + API-Ready Layer**: Buses smoothly advance along route corridors with live speed, seat occupancy, nearest stop, and ETA calculations. Automatically connects to a REST API when `VITE_API_BASE_URL` is set, with offline simulation fallback.
- **Journey Planner**: Matches and ranks direct or nearby routes based on origin, destination, distance, and active delays, with one-tap stop swapping.
- **Favourite Stops & Alerts Center**: Save favourite stops to `localStorage`, filter/read/dismiss service alerts, and switch to suggested alternate routes.
- **Driver Console**: Controlled bus/route assignment, optional device Geolocation API tracking (with simulated fallback), live session metrics, and CSV activity log export.
- **Admin Dashboard**: Live fleet KPIs, interactive hourly demand chart with hover/focus readouts, debounced multi-field search, status filtering, and CSV snapshot export.
- **Accessibility & Theming**: Light/dark mode toggle, skip-to-content link, ARIA roles on modals/tabs/toasts, `:focus-visible` outlines, keyboard shortcuts (`/` to search, `Esc` to close dialogs), and `prefers-reduced-motion` support.

## Project Structure

```text
src/
├── components/      # Map, JourneyPlanner, RouteList, BusDetails, Navbar, Modal, ToastStack, etc.
├── context/         # BusContext (live fleet + persistence) & ToastContext
├── data/            # Structured stops, routes, buses, alerts, and demand dataset
├── hooks/           # useBusLocation, useDriverTracking, useSearch, useKeyboardShortcut, etc.
├── pages/           # DashboardPage, DriverPage, AdminPage, AboutPage
├── services/        # api.js (AbortController fetch), simulationService.js, transitService.js
├── styles/          # Token-aligned component stylesheets
├── utils/           # animation, errorHandler, formatters, logger, routing, storage, validation
├── App.jsx          # App shell with ErrorBoundary, providers, and shortcuts
├── constants.js     # Centralized env-backed config and storage keys
├── main.jsx         # Clean React bootstrap entry
├── styles.css       # Design tokens, dark mode, layout, responsive styles
└── utils.js         # Haversine distance, polyline interpolation, bearing, ETA, CSV escaping
tests/
├── utils.test.js
└── routing-and-simulation.test.js
```

## Getting Started

```bash
npm install
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Create production build in `dist/` |
| `npm run preview` | Preview the production bundle locally |
| `npm test` | Run unit tests via Node's built-in test runner |

### Environment Variables

Copy `.env.example` to `.env.local` to customize defaults:

```env
VITE_MAP_CENTER_LAT=28.6139
VITE_MAP_CENTER_LNG=77.2090
VITE_MAP_ZOOM_LEVEL=12
VITE_API_BASE_URL=http://localhost:3000
VITE_API_TIMEOUT=5000
```

## Keyboard Shortcuts

- `/` — Focus journey planner or fleet search input
- `Esc` — Close open modal dialogs

## Roadmap

- [x] Modular architecture, live simulation, dark mode, accessibility, and unit tests
- [ ] Firebase Realtime Database / WebSocket live feed integration
- [ ] ML-based predictive ETA & crowd estimation
- [ ] Multilingual UI and SMS fallback for low-connectivity regions

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## License

MIT
