const LOG_LEVELS = { debug: 0, info: 1, warn: 2, error: 3 } as const;

type LogLevel = keyof typeof LOG_LEVELS;

let currentLevel: LogLevel = 'info';

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= LOG_LEVELS[currentLevel];
}

function writeLog(level: LogLevel, message: string, data?: Record<string, unknown>): void {
  if (!shouldLog(level)) return;

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(data && { data }),
  };

  process.stderr.write(JSON.stringify(entry) + '\n');
}

export const logger = {
  setLevel(level: LogLevel): void {
    currentLevel = level;
  },

  debug(message: string, data?: Record<string, unknown>): void {
    writeLog('debug', message, data);
  },

  info(message: string, data?: Record<string, unknown>): void {
    writeLog('info', message, data);
  },

  warn(message: string, data?: Record<string, unknown>): void {
    writeLog('warn', message, data);
  },

  error(message: string, data?: Record<string, unknown>): void {
    writeLog('error', message, data);
  },
};
