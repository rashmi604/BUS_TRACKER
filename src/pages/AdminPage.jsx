import React, { useCallback, useMemo, useState } from 'react';
import BusSearch from '../components/BusSearch.jsx';
import { MetricTile } from '../components/StatCard.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { useBusContext } from '../context/BusContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { HOURLY_DEMAND } from '../data/transitData.js';
import { useSearch } from '../hooks/useSearch.js';
import { escapeCsvCell } from '../utils.js';
import { formatRelativeTime, formatSpeed } from '../utils/formatters.js';

const AdminPage = ({ searchInputRef }) => {
  const { buses, routes, alerts, summary, lastUpdated, loading, refreshFleet, selectBus } =
    useBusContext();
  const { pushToast } = useToast();
  const [tab, setTab] = useState('overview');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [hoveredHour, setHoveredHour] = useState(null);

  const { filteredItems, handleSearch } = useSearch(buses, 'id');

  const onSearchChange = useCallback(
    ({ query, type }) => {
      handleSearch(query, type);
    },
    [handleSearch]
  );

  const visibleFleet = useMemo(() => {
    if (statusFilter === 'ALL') return filteredItems;
    return filteredItems.filter((b) => b.status === statusFilter);
  }, [filteredItems, statusFilter]);

  const exportFleetCsv = () => {
    const header = ['Bus ID', 'Route', 'Driver', 'Speed (km/h)', 'Seats Free', 'Occupancy %', 'Status', 'Delay'];
    const rows = visibleFleet.map((b) => [
      b.id,
      b.route,
      b.driver,
      b.speed,
      b.seats,
      b.occupancy,
      b.status,
      b.delay,
    ]);
    const csv = [header, ...rows].map((r) => r.map(escapeCsvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'buskr-fleet-snapshot.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    pushToast('Exported fleet snapshot CSV', 'success');
  };

  return (
    <main>
      <section className="page-title row-title">
        <div>
          <span className="eyebrow">ADMIN DASHBOARD • 03</span>
          <h1>Monitor the whole fleet.</h1>
          <p>
            Operational insights, live corridor health, and downloadable reports • Last updated{' '}
            {formatRelativeTime(lastUpdated)}.
          </p>
        </div>
        <div className="row-actions">
          <button type="button" className="secondary" onClick={exportFleetCsv}>
            ↓ Export CSV
          </button>
          <button
            type="button"
            className="primary"
            disabled={loading}
            onClick={async () => {
              await refreshFleet();
              pushToast('Fleet telemetry refreshed', 'success');
            }}
          >
            {loading ? 'Refreshing…' : '↻ Refresh data'}
          </button>
        </div>
      </section>

      <div className="admin-tabs" role="tablist" aria-label="Admin sections">
        {['overview', 'fleet', 'analytics'].map((section) => (
          <button
            key={section}
            type="button"
            role="tab"
            aria-selected={tab === section}
            className={tab === section ? 'on' : ''}
            onClick={() => setTab(section)}
          >
            {section[0].toUpperCase() + section.slice(1)}
          </button>
        ))}
      </div>

      <section className="admin-grid">
        <div className="panel admin-main">
          <div className="panel-head">
            <div>
              <span className="section-tag">REAL-TIME MONITORING</span>
              <h2>
                {tab === 'overview'
                  ? 'Fleet overview'
                  : tab === 'fleet'
                    ? `Fleet management (${visibleFleet.length})`
                    : 'Transit analytics'}
              </h2>
            </div>
            <span className="live-badge">
              <i aria-hidden="true" /> LIVE
            </span>
          </div>

          {tab === 'overview' && (
            <>
              <div className="big-numbers">
                <MetricTile
                  label="Active buses"
                  value={`${summary.activeBuses} / ${summary.totalBuses}`}
                />
                <MetricTile label="On-time rate" value={`${summary.onTimeRate}%`} />
                <MetricTile label="Avg delay" value={`${summary.avgDelay}m`} />
                <MetricTile label="Avg occupancy" value={`${summary.avgOccupancy}%`} />
              </div>

              <div className="chart">
                <div className="chart-head">
                  <small>Passenger demand by hour (hover bar for count)</small>
                  {hoveredHour && (
                    <strong className="chart-tooltip-inline">
                      {hoveredHour.hour}: {hoveredHour.passengers} riders
                    </strong>
                  )}
                </div>
                <div className="bars">
                  {HOURLY_DEMAND.map((entry) => (
                    <button
                      key={entry.hour}
                      type="button"
                      className="bar-btn"
                      style={{ height: `${entry.value}%` }}
                      onMouseEnter={() => setHoveredHour(entry)}
                      onFocus={() => setHoveredHour(entry)}
                      onMouseLeave={() => setHoveredHour(null)}
                      aria-label={`${entry.hour}: ${entry.passengers} passengers`}
                    >
                      <span>{entry.hour.slice(0, 2)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'fleet' && (
            <div className="fleet-panel-body">
              <BusSearch inputRef={searchInputRef} onSearch={onSearchChange} />

              <div className="status-filter-row" role="group" aria-label="Filter fleet by status">
                {['ALL', 'On Time', 'Delayed'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={statusFilter === status ? 'pill active' : 'pill'}
                    onClick={() => setStatusFilter(status)}
                  >
                    {status === 'ALL' ? 'All statuses' : status}
                  </button>
                ))}
              </div>

              {visibleFleet.length === 0 ? (
                <p className="empty-state">No buses match your search criteria.</p>
              ) : (
                visibleFleet.map((bus) => (
                  <div className="fleet-row" key={bus.id}>
                    <span className="fleet-icon" aria-hidden="true">
                      🚌
                    </span>
                    <div>
                      <b>{bus.id}</b>
                      <small>
                        {routes[bus.route]?.name || bus.route} • {bus.driver}
                      </small>
                    </div>
                    <strong>{formatSpeed(bus.speed)}</strong>
                    <span className="fleet-seats">{bus.seats} seats</span>
                    <StatusBadge status={bus.status} />
                    <button
                      type="button"
                      className="text-btn"
                      onClick={() => {
                        selectBus(bus.id, true);
                        pushToast(`Selected ${bus.id} for tracking`, 'info');
                      }}
                    >
                      Inspect
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'analytics' && (
            <div className="analytics">
              <div>
                <b>{summary.onTimeRate}%</b>
                <span>Current fleet on-time rate</span>
              </div>
              <div>
                <b>{summary.routeCount}</b>
                <span>Active monitored corridors</span>
              </div>
              <div>
                <b>31%</b>
                <span>Target wait-time reduction</span>
              </div>
              <div>
                <b>{alerts.length}</b>
                <span>Active service advisories</span>
              </div>
            </div>
          )}
        </div>

        <aside className="side">
          <div className="panel sidebar-pad">
            <span className="section-tag">GOVERNMENT BENEFITS</span>
            <h2>Why BusKr?</h2>
            <ul className="checklist">
              <li>Real-time monitoring directly from driver smartphones</li>
              <li>Fleet analytics covering speed, occupancy, and delays</li>
              <li>Exportable CSV audit trails for transit reviews</li>
              <li>Route efficiency insights to lower fuel consumption</li>
              <li>Scales to 100+ buses without dedicated IoT hardware</li>
            </ul>
          </div>

          <div className="panel quote">
            “Data turns everyday bus movement into reliable public service.”
            <small>— BusKr Smart Mobility Concept</small>
          </div>
        </aside>
      </section>
    </main>
  );
};

export default AdminPage;
