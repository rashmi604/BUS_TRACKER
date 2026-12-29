export const validators = {
  isEmail: (email) => {
    if (typeof email !== 'string') return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  },

  isPhoneNumber: (phone) => {
    if (typeof phone !== 'string') return false;
    const digits = phone.replace(/[^\d+]/g, '');
    return /^\+?[1-9]\d{7,14}$/.test(digits);
  },

  isBusNumber: (busNumber) => {
    if (typeof busNumber !== 'string') return false;
    return /^[A-Z]{2,4}-?\d{1,4}$/i.test(busNumber.trim());
  },

  isValidRoute: (route) => {
    if (!route || typeof route !== 'object') return false;
    const hasPath = Array.isArray(route.path) && route.path.length >= 2;
    const hasEndpoints = Boolean(route.startPoint && route.endPoint);
    return Boolean((hasEndpoints || hasPath) && (route.distance == null || Number(route.distance) > 0));
  },

  isValidLocation: (lat, lng) => {
    return (
      typeof lat === 'number' &&
      typeof lng === 'number' &&
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    );
  },

  isValidSpeed: (speed) => {
    return typeof speed === 'number' && Number.isFinite(speed) && speed >= 0 && speed <= 160;
  },

  isValidOccupancy: (occupancy) => {
    return typeof occupancy === 'number' && Number.isFinite(occupancy) && occupancy >= 0 && occupancy <= 100;
  },

  isNonEmptyString: (value) => {
    return typeof value === 'string' && value.trim().length > 0;
  },
};

export const validate = (value, rule) => {
  if (typeof rule === 'function') {
    return Boolean(rule(value));
  }
  return validators[rule] ? Boolean(validators[rule](value)) : false;
};
