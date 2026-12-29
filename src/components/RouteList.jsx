import React, { useState } from 'react';
import { formatDistance, formatEta } from '../utils/formatters.js';
import '../styles/route-list.css';

const RouteList = ({
  routes = [],
  buses = [],
  selectedRouteId = null,
  onSelectRoute,
}) => {
  const [expandedRoute, setExpandedRoute] = useState(selectedRouteId);

  const routeItems = Array.isArray(routes) ? routes : Object.values(routes);

  const toggleRoute = (route) => {
    setExpandedRoute((prev) => (prev === route.id ? null : route.id));
    onSelectRoute?.(route);
  };

  return (
    <div className="route-list panel">
      <div className="route-list-head">
        <span className="section-tag">ROUTES</span>
        <h3>Available routes ({routeItems.length})</h3>
      </div>

      <div className="routes-container">
        {routeItems.map((route) => {
          const activeBuses = buses.filter((b) => b.route === route.id);
          const busCount = route.busCount ?? activeBuses.length;
          const isSelected = selectedRouteId === route.id;
          const isExpanded = expandedRoute === route.id;
          const fastestEta = activeBuses.reduce(
            (min, b) => Math.min(min, b.etaMinutes ?? Infinity),
            route.eta ?? Infinity
          );

          return (
            <div
              key={route.id}
              className={`route-item ${isSelected ? 'selected' : ''}`}
            >
              <button
                type="button"
                className="route-header"
                onClick={() => toggleRoute(route)}
                aria-expanded={isExpanded}
              >
                <span
                  className="route-number"
                  style={{ background: route.color || 'var(--blue)' }}
                >
                  {route.number || route.id}
                </span>
                <span className="route-meta">
                  <span className="route-name">{route.name}</span>
                  <small>
                    {busCount} {busCount === 1 ? 'bus' : 'buses'} • ETA{' '}
                    {Number.isFinite(fastestEta) ? formatEta(fastestEta) : '—'}
                  </small>
                </span>
                <span className="route-chevron" aria-hidden="true">
                  {isExpanded ? '▾' : '▸'}
                </span>
              </button>

              {isExpanded && (
                <div className="route-details">
                  <div className="route-stats-row">
                    <span>
                      <strong>Distance:</strong> {formatDistance(route.distance)}
                    </span>
                    {route.frequencyMin && (
                      <span>
                        <strong>Every:</strong> {route.frequencyMin} min
                      </span>
                    )}
                  </div>
                  {Array.isArray(route.stops) && route.stops.length > 0 && (
                    <ol className="stop-timeline" aria-label={`Stops on ${route.id}`}>
                      {route.stops.map((stop) => (
                        <li key={stop}>{stop}</li>
                      ))}
                    </ol>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RouteList;
