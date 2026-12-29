import React, { useCallback } from 'react';
import { InfoCard, MetricTile } from '../components/StatCard.jsx';
import { useBusContext } from '../context/BusContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useDriverTracking } from '../hooks/useDriverTracking.js';
import { escapeCsvCell } from '../utils.js';
import { formatCoordinates, formatDistance, formatDuration } from '../utils/formatters.js';

const DriverPage = () => {
  const {
    buses,
    routes,
    selectedBus,
    selectBus,
    updateBusRoute,
    locationLogs,
    recordLocationLog,
    clearLocationLogs,
  } = useBusContext();
  const { pushToast } = useToast();

  const handleTick = useCallback(
    (coords, accuracy, source) => {
      if (selectedBus) {
        recordLocationLog(selectedBus.id, coords, accuracy, source);
      }
    },
    [selectedBus, recordLocationLog]
  );

  const driver = useDriverTracking({ bus: selectedBus, onLocationTick: handleTick });

  const exportLogsCsv = () => {
    if (locationLogs.length === 0) {
      pushToast('No location logs available to export', 'warning');
      return;
    }
    const header = ['Time', 'Bus ID', 'Latitude', 'Longitude', 'Accuracy (m)', 'Speed (km/h)', 'Nearest Stop', 'Source'];
    const rows = locationLogs.map((log) => [
      log.time,
      log.busId,
      log.lat,
      log.lng,
      log.accuracy,
      log.speed,
      log.nearestStop,
      log.source,
    ]);
    const csv = [header, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `buskr-location-log-${selectedBus?.id || 'fleet'}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    pushToast('Exported location log CSV', 'success');
  };

  return (
    <main>
      <section className="page-title">
        <span className="eyebrow">DRIVER APP • 02</span>
        <h1>
          Simple for drivers.
          <br />
          <em>Powerful for monitoring.</em>
        </h1>
        <p>
          Transmit GPS updates every few seconds using your device location or simulation mode so
          passengers and admins stay synced in real time.
        </p>
      </section>

      <section className="driver-layout">
        <div className="panel driver-console">
          <div className="panel-head">
            <div>
              <span className="section-tag">DRIVER CONSOLE</span>
              <h2>Start a tracking session</h2>
            </div>
            <span className={driver.isTracking ? 'live-badge' : 'offline'}>
              {driver.isTracking ? '● TRACKING' : '○ READY'}
            </span>
          </div>

          <label htmlFor="driver-bus-select">BUS ID</label>
          <select
            id="driver-bus-select"
            value={selectedBus?.id || ''}
            onChange={(e) => selectBus(e.target.value, false)}
          >
            {buses.map((bus) => (
              <option key={bus.id} value={bus.id}>
                {bus.id} — {bus.driver}
              </option>
            ))}
          </select>

          <label htmlFor="driver-route-select">ASSIGNED ROUTE</label>
          <select
            id="driver-route-select"
            value={selectedBus?.route || 'R1'}
            onChange={(e) => {
              if (selectedBus) {
                updateBusRoute(selectedBus.id, e.target.value);
                pushToast(`Assigned ${selectedBus.id} to route ${e.target.value}`, 'info');
              }
            }}
          >
            {Object.values(routes).map((route) => (
              <option key={route.id} value={route.id}>
                {route.id} — {route.name}
              </option>
            ))}
          </select>

          <label className="checkbox-row" htmlFor="use-real-gps">
            <input
              id="use-real-gps"
              type="checkbox"
              checked={driver.useRealGps}
              onChange={(e) => driver.setUseRealGps(e.target.checked)}
            />
            <span>Use device Geolocation API (falls back to simulation if blocked)</span>
          </label>

          <div className="gps-box">
            <div className={`gps-ring ${driver.isTracking ? 'pulsing' : ''}`} aria-hidden="true">
              ⌖
            </div>
            <div>
              <b>{driver.gpsStatus}</b>
              <small>
                {driver.lastCoords
                  ? `Coords: ${formatCoordinates(driver.lastCoords[0], driver.lastCoords[1])}`
                  : 'Waiting to start'}
              </small>
            </div>
            <span className={driver.isTracking ? 'gps-active-dot' : ''} aria-hidden="true">
              {driver.isTracking ? '●' : '○'}
            </span>
          </div>

          <button
            type="button"
            className={`primary wide ${driver.isTracking ? 'stop' : ''}`}
            onClick={() => {
              driver.toggleTracking();
              pushToast(
                driver.isTracking ? 'GPS tracking stopped' : 'GPS tracking started',
                driver.isTracking ? 'info' : 'success'
              );
            }}
          >
            {driver.isTracking ? 'Stop tracking' : 'Start GPS tracking'}{' '}
            <b aria-hidden="true">{driver.isTracking ? '■' : '▶'}</b>
          </button>
        </div>

        <div className="panel activity">
          <div className="activity-head">
            <div>
              <span className="section-tag">SESSION TELEMETRY</span>
              <h2>Live snapshot</h2>
            </div>
            <div className="activity-actions">
              <button type="button" className="secondary compact-btn" onClick={exportLogsCsv}>
                ↓ CSV
              </button>
              <button
                type="button"
                className="secondary compact-btn"
                onClick={() => {
                  clearLocationLogs();
                  pushToast('Cleared location history', 'info');
                }}
              >
                Clear
              </button>
            </div>
          </div>

          <div className="activity-grid">
            <MetricTile label="Session time" value={formatDuration(driver.elapsedSeconds)} />
            <MetricTile label="Distance" value={formatDistance(driver.distanceKm)} />
            <MetricTile label="Updates sent" value={driver.updatesSent} />
            <MetricTile label="GPS accuracy" value={`±${driver.accuracy} m`} />
          </div>

          <h3>Recent location log ({locationLogs.length})</h3>
          <div className="log-list">
            {locationLogs.length === 0 ? (
              <p className="empty-state">Start tracking to record live GPS coordinates.</p>
            ) : (
              locationLogs.slice(0, 6).map((entry) => (
                <div className="log" key={entry.id}>
                  <span aria-hidden="true">📍</span>
                  <div>
                    <b>
                      {entry.busId} • {entry.nearestStop}
                    </b>
                    <small>
                      {entry.time} • {formatCoordinates(entry.lat, entry.lng)} • ±{entry.accuracy}m (
                      {entry.source})
                    </small>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="benefit-grid">
        <InfoCard
          title="Quick Bus & Route Assignment"
          text="Minimal controls so drivers start trips in under 10 seconds."
        />
        <InfoCard
          title="Automatic GPS Sync"
          text="Supports real browser geolocation with graceful offline simulation."
        />
        <InfoCard
          title="Exportable Activity Log"
          text="Download clean CSV audit logs for route validation and reporting."
        />
        <InfoCard
          title="Low Data Footprint"
          text="Compact JSON payloads ideal for entry-level smartphones."
        />
      </section>
    </main>
  );
};

export default DriverPage;
