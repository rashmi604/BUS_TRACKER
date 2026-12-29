import React from 'react';
import { APP_PAGES } from '../constants.js';

const Footer = ({ onNavigate }) => (
  <footer className="footer">
    <div>
      <b>🚌 BusKr</b>
      <span>Real-time routes. Reliable rides.</span>
    </div>
    <div className="footer-links" aria-label="Footer navigation">
      {APP_PAGES.map(({ id, label }) => (
        <button key={id} type="button" onClick={() => onNavigate?.(id)}>
          {label}
        </button>
      ))}
    </div>
    <div className="footer-meta">
      Press <kbd>/</kbd> to search • <kbd>Esc</kbd> to close dialogs
    </div>
  </footer>
);

export default Footer;
