import { useEffect, useState } from 'react';

/**
 * Update the browser tab title dynamically for the active page.
 */
export const useDocumentTitle = (title, appName = 'BusKr') => {
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const prev = document.title;
    document.title = title ? `${title} | ${appName}` : `${appName} | Smart Bus Tracking System`;
    return () => {
      document.title = prev;
    };
  }, [title, appName]);
};

/**
 * Debounce any rapidly changing value by delay milliseconds.
 */
export const useDebounce = (value, delay = 200) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};
