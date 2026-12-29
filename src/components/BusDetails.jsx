import React from 'react';
import { formatTime } from '../utils';
import '../styles/bus-details.css';

const getStatusClass = (status = '') => {
  const normalized = String(status).toLowerCase();
  if (normalized.includes('delay') || normalized.includes('warn')) return 'warn';
  if (normalized.includes('offline') || normalized.includes('inactive')) return 'inactive';
  return 'active';
};

const BusDetails = ({
  bus,
  route,
  isFavourite = false,
  onToggleFavourite,
  nearestStop,
}) => {
  if (!bus) {
    return (
      <div className="bus-details panel">
        <span className="section-tag">SELECTED BUS</span>
        <p className="muted-copy">Select a bus on the map or list to view live telemetry.</p>
      </div>
    );
  }

  const occupancy =
    typeof bus.occupancy === 'number'
      ? Math.max(0, Math.min(100, Math.round(bus.occupancy)))
      : typeof bus.capacity === 'number' && bus.capacity > 0 && typeof bus.seats === 'number'
        ? Math.round(((bus.capacity - bus.seats) / bus.capacity) * 100)
        : null;
  const statusClass = getStatusClass(bus.status);
  const routeLabel = route?.name || bus.routeName || bus.route;

  return (
    <div className="bus-details panel" aria-label={`Details for ${bus.id}`}>
      <div className="card-top">
        <span className="section-tag">SELECTED BUS</span>
        <span className={`status ${statusClass}`}>{bus.status}</span>
      </div>

      <h3>{bus.id}</h3>
      <p className="bus-route-label">{routeLabel}</p>

      <div className="bus-data">
        <div>
          <b>{bus.speed}</b>
          <small>km/h</small>
        </div>
        <div>
          <b>{bus.seats ?? '—'}</b>
          <small>seats free</small>
        </div>
        <div>
          <b>{bus.delay ?? '—'}</b>
          <small>delay</small>
        </div>
      </div>

      {occupancy !== null && (
        <div className="occupancy-meter" aria-label={`Occupancy ${occupancy}%`}>
          <div className="occupancy-head">
            <span>Occupancy</span>
            <strong>{occupancy}%</strong>
          </div>
          <div className="occupancy-track">
            <div
              className={`occupancy-fill ${occupancy >= 80 ? 'high' : occupancy >= 55 ? 'mid' : 'low'}`}
              style={{ width: `${occupancy}%` }}
            />
          </div>
        </div>
      )}

      <div className="details-grid">
        {bus.driver && (
          <div className="detail-item">
            <label>Driver</label>
            <span>{bus.driver}</span>
          </div>
        )}
        {nearestStop && (
          <div className="detail-item">
            <label>Nearest stop</label>
            <span>{nearestStop}</span>
          </div>
        )}
        {bus.lastUpdate && (
          <div className="detail-item">
            <label>Last update</label>
            <span>{formatTime(bus.lastUpdate)}</span>
          </div>
        )}
        {typeof bus.etaMinutes === 'number' && (
          <div className="detail-item">
            <label>ETA</label>
            <span>{bus.etaMinutes} min</span>
          </div>
        )}
      </div>

      {typeof onToggleFavourite === 'function' && (
        <button
          type="button"
          className={`text-btn fav-toggle ${isFavourite ? 'saved' : ''}`}
          onClick={() => onToggleFavourite(nearestStop || routeLabel, bus)}
          aria-pressed={isFavourite}
        >
          {isFavourite ? '★ Saved to favourites' : '☆ Save stop to favourites'}
        </button>
      )}
    </div>
  );
};

export default BusDetails;
