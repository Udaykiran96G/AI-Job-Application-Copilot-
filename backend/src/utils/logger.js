const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };

const currentLevel = () => {
  const env = (process.env.LOG_LEVEL || 'info').toLowerCase();
  return LEVELS[env] ?? LEVELS.info;
};

const formatEntry = (level, message, meta) => {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
  };
  if (meta && Object.keys(meta).length > 0) {
    entry.meta = meta;
  }
  return JSON.stringify(entry);
};

const shouldLog = (level) => LEVELS[level] <= currentLevel();

const logger = {
  error(message, meta = {}) {
    if (shouldLog('error')) {
      console.error(formatEntry('error', message, meta));
    }
  },

  warn(message, meta = {}) {
    if (shouldLog('warn')) {
      console.warn(formatEntry('warn', message, meta));
    }
  },

  info(message, meta = {}) {
    if (shouldLog('info')) {
      console.info(formatEntry('info', message, meta));
    }
  },

  debug(message, meta = {}) {
    if (shouldLog('debug')) {
      console.debug(formatEntry('debug', message, meta));
    }
  },
};

export default logger;
