import React, { useEffect, useMemo } from 'react';
import { CircleMarker, MapContainer, Marker, Polyline, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import { DEFAULT_MAP_CENTER, DEFAULT_ZOOM_LEVEL, TILE_LAYERS } from '../constants.js';
import { formatEta, formatSpeed } from '../utils/formatters.js';

const createBusIcon = (isActive, color, heading = 0, isDelayed = false) =>
  L.divIcon({
    className: '',
    html: `<div class="bus-pin ${isActive ? 'active' : ''} ${isDelayed ? 'delayed' : ''}" style="--pin-color:${color || '#536dfe'}">
      <span class="bus-emoji" aria-hidden="true">🚌</span>
      <span class="bus-arrow" style="transform:rotate(${heading}deg)" aria-hidden="true">▲</span>
    </div>`,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });

function MapFlyController({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target?.pos) {
      map.flyTo(target.pos, target.zoom || 13, { duration: 0.7 });
    }
  }, [map, target]);
  return null;
}

const MapComponent = ({
  buses = [],
  routes = {},
  stops = [],
  selectedBusId = null,
  selectedRouteId = null,
  flyTarget = null,
  theme = 'light',
  routeFilter = 'ALL',
  onSelectBus,
  onSelectRoute,
  onRecenter,
  onFilterChange,
}) => {
  const tileConfig = theme === 'dark' ? TILE_LAYERS.dark : TILE_LAYERS.light;
  const routeEntries = useMemo(() => Object.entries(routes), [routes]);

  const visibleBuses = useMemo(
    () => (routeFilter === 'ALL' ? buses : buses.filter((b) => b.route === routeFilter)),
    [buses, routeFilter]
  );

  return (
    <div className="map-panel panel">
      <div className="panel-head map-head">
        <div>
          <span className="section-tag">LIVE NETWORK</span>
          <h2>Bus locations &amp; routes</h2>
          <p>Click a bus marker to inspect live speed, seats, and ETA.</p>
        </div>

        <div className="map-controls">
          {typeof onFilterChange === 'function' && (
            <div className="route-filter-pills" role="group" aria-label="Filter map by route">
              <button
                type="button"
                className={routeFilter === 'ALL' ? 'pill active' : 'pill'}
                onClick={() => onFilterChange('ALL')}
              >
                All
              </button>
              {routeEntries.map(([id, route]) => (
                <button
                  key={id}
                  type="button"
                  className={routeFilter === id ? 'pill active' : 'pill'}
                  onClick={() => onFilterChange(id)}
                  style={{ '--pill-color': route.color }}
                >
                  {id}
                </button>
              ))}
            </div>
          )}

          {typeof onRecenter === 'function' && (
            <button
              type="button"
              className="secondary compact-btn"
              onClick={onRecenter}
              aria-label="Recenter map"
              title="Recenter map"
            >
              ⌖ Center
            </button>
          )}
        </div>
      </div>

      <div className="map">
        <MapContainer
          center={DEFAULT_MAP_CENTER}
          zoom={DEFAULT_ZOOM_LEVEL}
          scrollWheelZoom
        >
          <TileLayer url={tileConfig.url} attribution={tileConfig.attribution} />

          {routeEntries.map(([id, route]) => {
            const isHighlighted =
              routeFilter === 'ALL' ? id === selectedRouteId : id === routeFilter;
            return (
              <Polyline
                key={id}
                positions={route.path}
                pathOptions={{
                  color: route.color || '#536dfe',
                  weight: isHighlighted ? 7 : 3,
                  opacity: isHighlighted ? 0.95 : 0.28,
                }}
                eventHandlers={{
                  click: () => onSelectRoute?.(id),
                }}
              />
            );
          })}

          {stops.map((stop) => (
            <CircleMarker
              key={stop.id || stop.name}
              center={stop.pos}
              radius={6}
              pathOptions={{
                color: '#ffffff',
                weight: 2,
                fillColor: '#536dfe',
                fillOpacity: 1,
              }}
            >
              <Tooltip direction="top" offset={[0, -8]}>
                {stop.name}
              </Tooltip>
              <Popup>
                <strong>{stop.name}</strong>
                <br />
                {stop.landmark || 'Bus stop'}
                {Array.isArray(stop.facilities) && stop.facilities.length > 0 && (
                  <>
                    <br />
                    <small>{stop.facilities.join(' • ')}</small>
                  </>
                )}
              </Popup>
            </CircleMarker>
          ))}

          {visibleBuses.map((bus) => {
            const route = routes[bus.route];
            const isActive = bus.id === selectedBusId;
            const isDelayed = bus.status === 'Delayed';
            return (
              <Marker
                key={bus.id}
                position={bus.pos}
                icon={createBusIcon(isActive, route?.color, bus.heading, isDelayed)}
                eventHandlers={{
                  click: () => onSelectBus?.(bus.id),
                }}
              >
                <Popup>
                  <strong>{bus.id}</strong> ({bus.route})
                  <br />
                  {route?.name}
                  <br />
                  {formatSpeed(bus.speed)} • {bus.seats} seats free • ETA {formatEta(bus.etaMinutes)}
                  <br />
                  <small>Status: {bus.status}</small>
                </Popup>
              </Marker>
            );
          })}

          <MapFlyController target={flyTarget} />
        </MapContainer>
      </div>

      <div className="legend">
        <span>🚌 Live bus</span>
        <span>
          <i className="dot" /> Bus stop
        </span>
        <span>
          <i className="route-dot" /> Selected route
        </span>
        <span>
          <i className="gray-route" /> Other routes
        </span>
        <span>
          <i className="delay-dot" /> Delayed bus
        </span>
      </div>
    </div>
  );
};

export default MapComponent;
