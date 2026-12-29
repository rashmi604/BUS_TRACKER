import React, { useState } from 'react';
import Modal from './Modal.jsx';
import { formatRelativeTime } from '../utils/formatters.js';

export const SmartAlertBanner = ({ alert, alternateRoute, onSelectRoute }) => {
  if (!alert) return null;

  return (
    <div className="alert-card" role="status">
      <div className="alert-card-title">
        <span aria-hidden="true">🔔</span>
        <b>{alert.title}</b>
      </div>
      <p>{alert.message}</p>
      {alternateRoute && (
        <button type="button" onClick={() => onSelectRoute?.(alternateRoute.id)}>
          Switch to {alternateRoute.id} ({alternateRoute.name}) →
        </button>
      )}
    </div>
  );
};

export const AlertCenterModal = ({
  isOpen,
  onClose,
  alerts = [],
  readAlertIds = [],
  alertsEnabled = true,
  onToggleAlerts,
  onMarkRead,
  onMarkAllRead,
  onDismiss,
  onSelectRoute,
}) => {
  const [filter, setFilter] = useState('all');

  const visibleAlerts = alerts.filter((alert) => {
    if (filter === 'unread') return !readAlertIds.includes(alert.id);
    if (filter === 'warning') return alert.severity === 'warning';
    return true;
  });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Service alerts"
      size="md"
      footer={
        <div className="modal-footer-row">
          <button type="button" className="secondary compact-btn" onClick={onToggleAlerts}>
            {alertsEnabled ? 'Mute notifications' : 'Enable notifications'}
          </button>
          <button type="button" className="primary compact-btn" onClick={onMarkAllRead}>
            Mark all read
          </button>
        </div>
      }
    >
      <div className="alert-filter-row" role="tablist" aria-label="Filter alerts">
        {['all', 'unread', 'warning'].map((mode) => (
          <button
            key={mode}
            type="button"
            role="tab"
            aria-selected={filter === mode}
            className={filter === mode ? 'pill active' : 'pill'}
            onClick={() => setFilter(mode)}
          >
            {mode[0].toUpperCase() + mode.slice(1)}
          </button>
        ))}
      </div>

      {visibleAlerts.length === 0 ? (
        <p className="empty-state">No alerts match this filter right now.</p>
      ) : (
        <div className="alert-list">
          {visibleAlerts.map((alert) => {
            const isUnread = !readAlertIds.includes(alert.id);
            return (
              <article
                key={alert.id}
                className={`alert-item alert-${alert.severity || 'info'} ${isUnread ? 'unread' : ''}`}
              >
                <div className="alert-item-head">
                  <strong>{alert.title}</strong>
                  <small>{formatRelativeTime(alert.timestamp)}</small>
                </div>
                <p>{alert.message}</p>
                <div className="alert-item-actions">
                  {alert.alternateRouteId && (
                    <button
                      type="button"
                      className="text-btn"
                      onClick={() => {
                        onSelectRoute?.(alert.alternateRouteId);
                        onClose?.();
                      }}
                    >
                      View {alert.alternateRouteId} →
                    </button>
                  )}
                  {isUnread && (
                    <button
                      type="button"
                      className="text-btn subtle"
                      onClick={() => onMarkRead?.(alert.id)}
                    >
                      Mark read
                    </button>
                  )}
                  <button
                    type="button"
                    className="text-btn subtle"
                    onClick={() => onDismiss?.(alert.id)}
                  >
                    Dismiss
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </Modal>
  );
};
