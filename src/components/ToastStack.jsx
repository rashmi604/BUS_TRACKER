import React from 'react';
import { useToast } from '../context/ToastContext.jsx';

const VARIANT_ICON = {
  success: '✓',
  info: 'ℹ',
  warning: '⚠',
  error: '✕',
};

const ToastStack = () => {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type || 'info'}`} role="status">
          <span className="toast-icon" aria-hidden="true">
            {VARIANT_ICON[toast.type] || '•'}
          </span>
          <span className="toast-message">{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
          >
            &times;
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastStack;
