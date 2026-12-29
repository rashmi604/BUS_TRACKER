import { useEffect, useState } from 'react';

/**
 * Subscribe to a global keyboard shortcut while skipping text inputs unless opted in.
 */
export const useKeyboardShortcut = (key, callback, options = {}) => {
  const { allowInInputs = false, ctrlOrMeta = false, enabled = true } = options;

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return undefined;

    const handleKeyDown = (event) => {
      const target = event.target;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isInput && !allowInInputs) return;
      if (ctrlOrMeta && !(event.ctrlKey || event.metaKey)) return;
      if (event.key.toLowerCase() === key.toLowerCase()) {
        callback(event);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [key, callback, allowInInputs, ctrlOrMeta, enabled]);
};

/**
 * Track whether a CSS media query currently matches.
 */
export const useMediaQuery = (query) => {
  const getMatches = () =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(query).matches
      : false;

  const [matches, setMatches] = useState(getMatches);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const media = window.matchMedia(query);
    const onChange = (event) => setMatches(event.matches);
    setMatches(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [query]);

  return matches;
};
