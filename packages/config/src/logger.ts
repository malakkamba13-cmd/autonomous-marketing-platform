import { getEnv } from "./env";

export type LogLevel = "debug" | "info" | "warn" | "error";

const LEVELS: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

export interface LogMeta {
  organizationId?: string;
  userId?: string;
  traceId?: string;
  [key: string]: unknown;
}

/**
 * Structured logger with level filtering and JSON output in production.
 * Always safe to call from any package.
 */
class Logger {
  private level: LogLevel;

  constructor() {
    let configured: LogLevel = "info";
    try {
      configured = getEnv().LOG_LEVEL;
    } catch {
      configured = "info";
    }
    this.level = configured;
  }

  private write(level: LogLevel, message: string, meta?: LogMeta): void {
    if (LEVELS[level] < LEVELS[this.level]) return;
    const entry = {
      level,
      time: new Date().toISOString(),
      message,
      ...meta,
    };
    if (process.env.NODE_ENV === "production") {
      process.stdout.write(`${JSON.stringify(entry)}\n`);
    } else {
      const color =
        level === "error"
          ? "\x1b[31m"
          : level === "warn"
            ? "\x1b[33m"
            : level === "info"
              ? "\x1b[36m"
              : "\x1b[90m";
      process.stdout.write(`${color}[${level}]\x1b[0m ${message}\n`);
    }
  }

  debug(message: string, meta?: LogMeta): void {
    this.write("debug", message, meta);
  }
  info(message: string, meta?: LogMeta): void {
    this.write("info", message, meta);
  }
  warn(message: string, meta?: LogMeta): void {
    this.write("warn", message, meta);
  }
  error(message: string, meta?: LogMeta): void {
    this.write("error", message, meta);
  }
}

export const logger = new Logger();
export default logger;
