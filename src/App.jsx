import React, { useCallback, useRef, useState } from 'react';
import { AlertCenterModal } from './components/AlertCenter.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Footer from './components/Footer.jsx';
import Navbar from './components/Navbar.jsx';
import ToastStack from './components/ToastStack.jsx';
import { APP_PAGES } from './constants.js';
import { BusProvider, useBusContext } from './context/BusContext.jsx';
import { ToastProvider, useToast } from './context/ToastContext.jsx';
import { useDocumentTitle } from './hooks/useDocumentTitle.js';
import { useKeyboardShortcut } from './hooks/useKeyboardShortcut.js';
import AboutPage from './pages/AboutPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import DriverPage from './pages/DriverPage.jsx';

function AppShell() {
  const [page, setPage] = useState('dashboard');
  const [alertsOpen, setAlertsOpen] = useState(false);
  const searchInputRef = useRef(null);

  const {
    alerts,
    readAlertIds,
    unreadAlertCount,
    alertsEnabled,
    theme,
    simulationPaused,
    dataSource,
    setAlertsEnabled,
    markAlertRead,
    markAllAlertsRead,
    dismissAlert,
    selectRoute,
    toggleTheme,
  } = useBusContext();
  const { pushToast } = useToast();

  const currentPageMeta = APP_PAGES.find((p) => p.id === page) || APP_PAGES[0];
  useDocumentTitle(currentPageMeta.title);

  const focusSearch = useCallback((event) => {
    event.preventDefault();
    searchInputRef.current?.focus();
  }, []);

  useKeyboardShortcut('/', focusSearch);

  const handleNavigate = useCallback((nextPage) => {
    setPage(nextPage);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Navbar
        page={page}
        onNavigate={handleNavigate}
        unreadAlertCount={unreadAlertCount}
        onOpenAlerts={() => setAlertsOpen(true)}
        theme={theme}
        onToggleTheme={() => {
          toggleTheme();
          pushToast(`Switched to ${theme === 'dark' ? 'light' : 'dark'} mode`, 'info');
        }}
        simulationPaused={simulationPaused}
        dataSource={dataSource}
      />

      <div id="main-content">
        <ErrorBoundary onReset={() => setPage('dashboard')}>
          {page === 'dashboard' && <DashboardPage searchInputRef={searchInputRef} />}
          {page === 'driver' && <DriverPage />}
          {page === 'admin' && <AdminPage searchInputRef={searchInputRef} />}
          {page === 'about' && <AboutPage />}
        </ErrorBoundary>
      </div>

      <Footer onNavigate={handleNavigate} />

      <AlertCenterModal
        isOpen={alertsOpen}
        onClose={() => setAlertsOpen(false)}
        alerts={alerts}
        readAlertIds={readAlertIds}
        alertsEnabled={alertsEnabled}
        onToggleAlerts={() => {
          setAlertsEnabled(!alertsEnabled);
          pushToast(!alertsEnabled ? 'Notifications enabled' : 'Notifications muted', 'info');
        }}
        onMarkRead={markAlertRead}
        onMarkAllRead={() => {
          markAllAlertsRead();
          pushToast('All alerts marked as read', 'success');
        }}
        onDismiss={(id) => {
          dismissAlert(id);
          pushToast('Alert dismissed', 'info');
        }}
        onSelectRoute={(routeId) => {
          selectRoute(routeId);
          handleNavigate('dashboard');
          pushToast(`Showing alternate route ${routeId}`, 'success');
        }}
      />

      <ToastStack />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <BusProvider>
          <AppShell />
        </BusProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
