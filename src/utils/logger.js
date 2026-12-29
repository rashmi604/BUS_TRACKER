export const LogLevel = {
  DEBUG: 'DEBUG',
  INFO: 'INFO',
  WARN: 'WARN',
  ERROR: 'ERROR',
  SILENT: 'SILENT',
};

const LEVEL_WEIGHT = {
  [LogLevel.DEBUG]: 10,
  [LogLevel.INFO]: 20,
  [LogLevel.WARN]: 30,
  [LogLevel.ERROR]: 40,
  [LogLevel.SILENT]: 99,
};

export class Logger {
  constructor(name, options = {}) {
    this.name = name;
    this.level = options.level || LogLevel.INFO;
    this.sink =
      typeof options.sink === 'function'
        ? options.sink
        : (entry) => {
            const method =
              entry.level === LogLevel.ERROR
                ? 'error'
                : entry.level === LogLevel.WARN
                  ? 'warn'
                  : 'log';
            console[method](`[${entry.level}] ${entry.name}: ${entry.message}`, entry.data ?? '');
          };
  }

  setLevel(level) {
    if (level in LEVEL_WEIGHT) {
      this.level = level;
    }
  }

  shouldLog(level) {
    return (LEVEL_WEIGHT[level] ?? 99) >= (LEVEL_WEIGHT[this.level] ?? 20);
  }

  log(level, message, data = null) {
    if (!this.shouldLog(level)) return null;
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      name: this.name,
      message,
      data,
    };
    this.sink(entry);
    return entry;
  }

  debug(message, data) {
    return this.log(LogLevel.DEBUG, message, data);
  }

  info(message, data) {
    return this.log(LogLevel.INFO, message, data);
  }

  warn(message, data) {
    return this.log(LogLevel.WARN, message, data);
  }

  error(message, data) {
    return this.log(LogLevel.ERROR, message, data);
  }
}

export const createLogger = (name, options) => new Logger(name, options);
