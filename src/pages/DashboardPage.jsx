import React, { useMemo, useState } from 'react';
import BusDetails from '../components/BusDetails.jsx';
import FavouriteStops from '../components/FavouriteStops.jsx';
import JourneyPlanner from '../components/JourneyPlanner.jsx';
import MapComponent from '../components/MapComponent.jsx';
import RouteList from '../components/RouteList.jsx';
import { SmartAlertBanner } from '../components/AlertCenter.jsx';
import { FeatureCard, StatCard } from '../components/StatCard.jsx';
import { useBusContext } from '../context/BusContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { findNearestStop } from '../utils.js';
import { formatRelativeTime } from '../utils/formatters.js';
import { findAlternateRoute } from '../utils/routing.js';

const DashboardPage = ({ searchInputRef }) => {
  const {
    buses,
    routes,
    stops,
    alerts,
    summary,
    selectedBus,
    selectedBusId,
    selectedRoute,
    selectedRouteId,
    flyTarget,
    favouriteStops,
    alertsEnabled,
    theme,
    simulationPaused,
    lastUpdated,
    setAlertsEnabled,
    selectBus,
    selectRoute,
    focusStop,
    recenterMap,
    toggleFavouriteStop,
    toggleSimulation,
  } = useBusContext();
  const { pushToast } = useToast();
  const [routeFilter, setRouteFilter] = useState('ALL');

  const nearestStop = useMemo(
    () => (selectedBus?.pos ? findNearestStop(selectedBus.pos, stops)?.stop?.name : null),
    [selectedBus, stops]
  );

  const primaryAlert = useMemo(
    () => alerts.find((a) => a.severity === 'warning') || alerts[0] || null,
    [alerts]
  );

  const alternateOption = useMemo(
    () => findAlternateRoute(primaryAlert?.routeId || selectedRouteId, routes, buses),
    [primaryAlert, selectedRouteId, routes, buses]
  );

  const heroEta = selectedBus?.etaMinutes ?? selectedRoute?.eta ?? summary.avgEta;
  const progressWidth = Math.max(18, Math.min(95, Math.round(100 - heroEta * 4.5)));

  const handleToggleFav = (stopName) => {
    const label = stopName || selectedRoute?.startPoint;
    if (!label) return;
    const isNowSaved = !favouriteStops.includes(label);
    toggleFavouriteStop(label);
    pushToast(isNowSaved ? `Saved ${label} to favourites` : `Removed ${label} from favourites`, 'info');
  };

  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">SMART PUBLIC TRANSPORT • 01</div>
          <h1>
            Know where your bus is.
            <br />
            <em>Before you leave.</em>
          </h1>
          <p>
            BusKr combines live GPS simulation, interactive OpenStreetMap layers, and smart route
            ranking to make everyday public bus travel predictable and stress-free.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="primary"
              onClick={() => {
                if (selectedBus) selectBus(selectedBus.id, true);
                pushToast(`Tracking ${selectedBus?.id || 'selected bus'} on live map`, 'success');
              }}
            >
              Track my bus <b aria-hidden="true">→</b>
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setAlertsEnabled(!alertsEnabled);
                pushToast(!alertsEnabled ? 'Smart alerts enabled' : 'Smart alerts muted', 'info');
              }}
            >
              {alertsEnabled ? '🔔 Alerts ON' : '🔕 Alerts OFF'}
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => {
                toggleSimulation();
                pushToast(simulationPaused ? 'Live updates resumed' : 'Live updates paused', 'info');
              }}
            >
              {simulationPaused ? '▶ Resume live' : '⏸ Pause live'}
            </button>
          </div>
        </div>

        <div className="hero-metric" aria-live="polite">
          <span>NEXT ARRIVAL ({selectedBus?.id || 'FLEET'})</span>
          <strong>
            {heroEta}
            <small>min</small>
          </strong>
          <div className="metric-route">
            <span
              className="inline-dot"
              style={{ background: selectedRoute?.color || '#7086ff' }}
              aria-hidden="true"
            />
            {selectedRoute?.name || 'All corridors active'}
          </div>
          <div className="metric-progress">
            <i style={{ width: `${progressWidth}%` }} />
          </div>
          <small>
            {simulationPaused ? 'Paused' : `Updated ${formatRelativeTime(lastUpdated)}`} •{' '}
            {summary.onTimeRate}% fleet on time
          </small>
        </div>
      </section>

      <section className="quick-stats" aria-label="Live fleet metrics">
        <StatCard
          value={String(summary.activeBuses).padStart(2, '0')}
          label="Buses online"
          icon="🚌"
        />
        <StatCard
          value={`${String(summary.avgEta).padStart(2, '0')} min`}
          label="Average ETA"
          icon="⏱"
        />
        <StatCard value={`${summary.onTimeRate}%`} label="On-time rate" icon="🎯" />
        <StatCard value={`${summary.avgSpeed} km/h`} label="Avg fleet speed" icon="📡" />
      </section>

      <section className="workspace">
        <div className="workspace-main">
          <MapComponent
            buses={buses}
            routes={routes}
            stops={stops}
            selectedBusId={selectedBusId}
            selectedRouteId={selectedRouteId}
            flyTarget={flyTarget}
            theme={theme}
            routeFilter={routeFilter}
            onSelectBus={(id) => selectBus(id, true)}
            onSelectRoute={(id) => selectRoute(id)}
            onRecenter={recenterMap}
            onFilterChange={setRouteFilter}
          />

          <RouteList
            routes={routes}
            buses={buses}
            selectedRouteId={selectedRouteId}
            onSelectRoute={(route) => {
              selectRoute(route.id);
              pushToast(`Selected route ${route.id}`, 'info');
            }}
          />
        </div>

        <aside className="side">
          <JourneyPlanner
            stops={stops}
            routes={routes}
            buses={buses}
            searchInputRef={searchInputRef}
            onSelectRoute={(id) => selectRoute(id)}
            onFocusStop={(name) => focusStop(name)}
            onNotify={(msg, type) => pushToast(msg, type)}
          />

          <FavouriteStops
            favourites={favouriteStops}
            onFocusStop={(name) => {
              focusStop(name);
              pushToast(`Focused map on ${name}`, 'info');
            }}
            onRemove={(name) => {
              toggleFavouriteStop(name);
              pushToast(`Removed ${name} from favourites`, 'info');
            }}
          />

          <BusDetails
            bus={selectedBus}
            route={selectedRoute}
            nearestStop={nearestStop}
            isFavourite={Boolean(nearestStop && favouriteStops.includes(nearestStop))}
            onToggleFavourite={handleToggleFav}
          />

          <SmartAlertBanner
            alert={primaryAlert}
            alternateRoute={alternateOption?.route || null}
            onSelectRoute={(id) => {
              selectRoute(id);
              pushToast(`Switched to alternate route ${id}`, 'success');
            }}
          />
        </aside>
      </section>

      <section className="features" aria-label="Platform capabilities">
        <FeatureCard
          icon="📡"
          title="Live ETA"
          text="Continuous distance and speed-based arrival estimates along each route."
        />
        <FeatureCard
          icon="🧠"
          title="Smart alerts"
          text="Real-time delay notifications with one-click alternate route suggestions."
        />
        <FeatureCard
          icon="↗"
          title="Journey planner"
          text="Ranks direct and nearby routes using live traffic delays and proximity."
        />
        <FeatureCard
          icon="⭐"
          title="Favourite stops"
          text="Saved locally in your browser for instant one-tap tracking next visit."
        />
      </section>
    </main>
  );
};

export default DashboardPage;
