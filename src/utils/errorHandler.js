export class BusTrackerError extends Error {
  constructor(message, code = 'UNKNOWN_ERROR', details = null) {
    super(message);
    this.name = 'BusTrackerError';
    this.code = code;
    this.details = details;
  }
}

export class APIError extends BusTrackerError {
  constructor(message, statusCode = 500, details = null) {
    super(message, 'API_ERROR', details);
    this.name = 'APIError';
    this.statusCode = statusCode;
  }
}

export class NetworkError extends BusTrackerError {
  constructor(message = 'Network request failed', details = null) {
    super(message, 'NETWORK_ERROR', details);
    this.name = 'NetworkError';
  }
}

export class ValidationError extends BusTrackerError {
  constructor(message, field = null, details = null) {
    super(message, 'VALIDATION_ERROR', details);
    this.name = 'ValidationError';
    this.field = field;
  }
}

/**
 * Normalize any thrown value into a structured error summary object.
 * @param {unknown} error
 * @param {string} [context]
 * @returns {{ message: string, code: string, context: string, statusCode?: number, field?: string | null }}
 */
export const normalizeError = (error, context = '') => {
  if (error instanceof BusTrackerError) {
    const result = {
      message: error.message,
      code: error.code,
      context,
    };
    if (error instanceof APIError) {
      result.statusCode = error.statusCode;
    }
    if (error instanceof ValidationError) {
      result.field = error.field;
    }
    return result;
  }

  if (error instanceof Error) {
    return {
      message: error.message || 'An unexpected error occurred',
      code: error.code || 'UNKNOWN_ERROR',
      context,
    };
  }

  return {
    message: typeof error === 'string' && error.trim() ? error : 'An unexpected error occurred',
    code: 'UNKNOWN_ERROR',
    context,
  };
};

/**
 * Log and return a normalized error payload for UI consumption.
 * @param {unknown} error
 * @param {string} [context]
 * @param {{ silent?: boolean, onLog?: (msg: string, err: unknown) => void }} [options]
 */
export const handleError = (error, context = '', options = {}) => {
  const { silent = false, onLog } = options;
  const label = context ? `Error in ${context}:` : 'Application error:';

  if (!silent) {
    if (typeof onLog === 'function') {
      onLog(label, error);
    } else {
      console.error(label, error);
    }
  }

  return normalizeError(error, context);
};
