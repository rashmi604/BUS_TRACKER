import React, { useMemo, useState } from 'react';
import { findBestRoutes } from '../utils/routing.js';
import { formatEta } from '../utils/formatters.js';

const JourneyPlanner = ({
  stops = [],
  routes = {},
  buses = [],
  searchInputRef,
  onSelectRoute,
  onFocusStop,
  onNotify,
}) => {
  const [from, setFrom] = useState('Current Location');
  const [to, setTo] = useState('CTU Workshop');
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState([]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stops
      .filter((s) => !q || s.name.toLowerCase().includes(q) || s.code?.toLowerCase().includes(q))
      .slice(0, 4);
  }, [stops, query]);

  const handleSwap = () => {
    if (from === 'Current Location') {
      setFrom(to);
      setTo(stops[0]?.name || 'ABES Engineering College');
    } else {
      const prevFrom = from;
      setFrom(to);
      setTo(prevFrom);
    }
    setQuery('');
    onNotify?.('Origin and destination swapped', 'info');
  };

  const handleFindRoute = (event) => {
    event?.preventDefault();
    const destination = query.trim() || to;
    const ranked = findBestRoutes(from, destination, routes, stops, buses);
    setMatches(ranked.slice(0, 2));
    if (ranked[0]) {
      onSelectRoute?.(ranked[0].routeId);
      onNotify?.(
        `Best route: ${ranked[0].routeId} (${formatEta(ranked[0].etaMinutes)} ETA)`,
        'success'
      );
    } else {
      onNotify?.('No matching route found for those stops', 'warning');
    }
  };

  return (
    <form className="panel planner" onSubmit={handleFindRoute}>
      <div className="panel-head compact">
        <div>
          <span className="section-tag">JOURNEY PLANNER</span>
          <h2>Where are you going?</h2>
        </div>
        <button
          type="button"
          className="swap-btn"
          onClick={handleSwap}
          aria-label="Swap origin and destination"
          title="Swap stops"
        >
          ⇅
        </button>
      </div>

      <label htmlFor="planner-from">FROM</label>
      <select id="planner-from" value={from} onChange={(e) => setFrom(e.target.value)}>
        <option value="Current Location">Current Location</option>
        {stops.map((stop) => (
          <option key={stop.id || stop.name} value={stop.name}>
            {stop.name}
          </option>
        ))}
      </select>

      <label htmlFor="planner-to">TO</label>
      <div className="input">
        <span aria-hidden="true">⌕</span>
        <input
          id="planner-to"
          ref={searchInputRef}
          type="text"
          value={query || to}
          onChange={(e) => {
            setQuery(e.target.value);
            setTo(e.target.value);
          }}
          placeholder="Search a destination stop"
        />
        {(query || to) && (
          <button
            type="button"
            className="inline-clear"
            onClick={() => {
              setQuery('');
              setTo('');
            }}
            aria-label="Clear destination"
          >
            &times;
          </button>
        )}
      </div>

      <div className="suggestions" role="list" aria-label="Suggested stops">
        {suggestions.map((stop) => (
          <button
            key={stop.id || stop.name}
            type="button"
            onClick={() => {
              setTo(stop.name);
              setQuery('');
              onFocusStop?.(stop.name);
              onNotify?.(`Destination set to ${stop.name}`, 'info');
            }}
          >
            <span>{stop.name}</span>
            <b aria-hidden="true">›</b>
          </button>
        ))}
      </div>

      <button type="submit" className="primary wide">
        Find best route <b aria-hidden="true">→</b>
      </button>

      {matches.length > 0 && (
        <div className="planner-results" aria-live="polite">
          {matches.map((item) => (
            <button
              key={item.routeId}
              type="button"
              className="planner-result"
              onClick={() => onSelectRoute?.(item.routeId)}
            >
              <span
                className="route-chip"
                style={{ background: item.route.color || 'var(--blue)' }}
              >
                {item.routeId}
              </span>
              <span className="planner-result-text">
                <strong>{item.directMatch ? 'Direct match' : 'Nearby route'}</strong>
                <small>{item.route.name}</small>
              </span>
              <b>{formatEta(item.etaMinutes)}</b>
            </button>
          ))}
        </div>
      )}
    </form>
  );
};

export default JourneyPlanner;
