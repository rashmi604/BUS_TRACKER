import React, { useState } from 'react';
import { APP_PAGES } from '../constants.js';

const Navbar = ({
  page,
  onNavigate,
  unreadAlertCount = 0,
  onOpenAlerts,
  theme = 'light',
  onToggleTheme,
  simulationPaused = false,
  dataSource = 'simulated',
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSelectPage = (id) => {
    onNavigate(id);
    setMenuOpen(false);
  };

  return (
    <header className="navbar">
      <button
        type="button"
        className="logo"
        onClick={() => handleSelectPage('dashboard')}
        aria-label="BusKr Home"
      >
        <span aria-hidden="true">🚌</span>
        Bus<span className="logo-accent">Kr</span>
      </button>

      <nav className="desktop-nav" aria-label="Primary navigation">
        {APP_PAGES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className={page === id ? 'nav active' : 'nav'}
            onClick={() => handleSelectPage(id)}
            aria-current={page === id ? 'page' : undefined}
          >
            {label}
          </button>
        ))}
      </nav>

      <div className="nav-right">
        <span className={`live ${simulationPaused ? 'paused' : ''}`}>
          <i aria-hidden="true" />
          {simulationPaused ? 'PAUSED' : dataSource === 'api' ? 'API LIVE' : 'SIM LIVE'}
        </span>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? '☀' : '☾'}
        </button>

        <button
          type="button"
          className="icon-btn bell"
          onClick={onOpenAlerts}
          aria-label={`Alerts (${unreadAlertCount} unread)`}
          title="Service alerts"
        >
          🔔
          {unreadAlertCount > 0 && (
            <span className="badge-dot" aria-hidden="true">
              {unreadAlertCount > 9 ? '9+' : unreadAlertCount}
            </span>
          )}
        </button>

        <div className="avatar" title="Rashmi" aria-hidden="true">
          R
        </div>

        <button
          type="button"
          className="icon-btn menu-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {menuOpen && (
        <nav id="mobile-navigation" className="mobile-drawer" aria-label="Mobile navigation">
          {APP_PAGES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className={page === id ? 'nav active' : 'nav'}
              onClick={() => handleSelectPage(id)}
              aria-current={page === id ? 'page' : undefined}
            >
              {label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
};

export default Navbar;
