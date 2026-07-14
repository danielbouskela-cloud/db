/**
 * Simple logger compatible with Next.js Turbopack
 * Provides structured logging without pino's thread-stream dependency
 */

type LogLevel = 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal';

const LOG_LEVELS: Record<LogLevel, number> = {
  trace: 10,
  debug: 20,
  info: 30,
  warn: 40,
  error: 50,
  fatal: 60,
};

const currentLevel = (process.env.LOG_LEVEL || 'info') as LogLevel;
const currentLevelValue = LOG_LEVELS[currentLevel] || LOG_LEVELS.info;

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= currentLevelValue;
}

function formatMessage(
  level: LogLevel,
  obj: Record<string, unknown> | string,
  msg?: string
): void {
  if (!shouldLog(level)) return;

  const timestamp = new Date().toISOString();
  const levelUpper = level.toUpperCase();

  let context: Record<string, unknown> = {};
  let message = '';

  if (typeof obj === 'string') {
    message = obj;
  } else {
    context = obj;
    message = msg || '';
  }

  const logObj = {
    level: levelUpper,
    time: timestamp,
    msg: message,
    ...context,
  };

  // Use appropriate console method
  const consoleFn =
    level === 'error' || level === 'fatal'
      ? console.error
      : level === 'warn'
        ? console.warn
        : level === 'debug' || level === 'trace'
          ? console.debug
          : console.info;

  consoleFn(JSON.stringify(logObj));
}

export const logger = {
  trace: (obj: Record<string, unknown> | string, msg?: string) =>
    formatMessage('trace', obj, msg),
  debug: (obj: Record<string, unknown> | string, msg?: string) =>
    formatMessage('debug', obj, msg),
  info: (obj: Record<string, unknown> | string, msg?: string) =>
    formatMessage('info', obj, msg),
  warn: (obj: Record<string, unknown> | string, msg?: string) =>
    formatMessage('warn', obj, msg),
  error: (obj: Record<string, unknown> | string, msg?: string) =>
    formatMessage('error', obj, msg),
  fatal: (obj: Record<string, unknown> | string, msg?: string) =>
    formatMessage('fatal', obj, msg),
};
