export const easing = {
  linear: (t) => t,
  easeInQuad: (t) => t * t,
  easeOutQuad: (t) => t * (2 - t),
  easeInOutQuad: (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
  easeInCubic: (t) => t * t * t,
  easeOutCubic: (t) => {
    const p = t - 1;
    return p * p * p + 1;
  },
};

const getNow = () =>
  typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();

/**
 * Interpolate linearly between two geographic [lat, lng] positions.
 * @param {[number, number]} from
 * @param {[number, number]} to
 * @param {number} progress Clamped between 0 and 1
 * @returns {[number, number]}
 */
export const interpolatePosition = (from, to, progress) => {
  const t = Math.max(0, Math.min(1, progress));
  return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
};

/**
 * Animate a numeric value over time and invoke onUpdate on each frame.
 * Returns a cancel function and a promise resolving to the final value.
 * @param {number} from
 * @param {number} to
 * @param {number} duration Duration in milliseconds
 * @param {(value: number, progress: number) => void} [onUpdate]
 * @param {(t: number) => number} [easingFunc]
 * @returns {{ promise: Promise<number>, cancel: () => void }}
 */
export const animate = (from, to, duration, onUpdate, easingFunc = easing.easeOutCubic) => {
  let frameId = null;
  let cancelled = false;

  const promise = new Promise((resolve) => {
    if (duration <= 0 || typeof requestAnimationFrame === 'undefined') {
      if (typeof onUpdate === 'function') onUpdate(to, 1);
      resolve(to);
      return;
    }

    const start = getNow();

    const step = (now) => {
      if (cancelled) {
        resolve(from);
        return;
      }

      const elapsed = Math.max(0, now - start);
      const progress = Math.min(elapsed / duration, 1);
      const eased = easingFunc(progress);
      const value = from + (to - from) * eased;

      if (typeof onUpdate === 'function') {
        onUpdate(value, progress);
      }

      if (progress >= 1) {
        resolve(to);
      } else {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
  });

  const cancel = () => {
    cancelled = true;
    if (frameId !== null && typeof cancelAnimationFrame === 'undefined' === false) {
      cancelAnimationFrame(frameId);
    }
  };

  return { promise, cancel };
};
