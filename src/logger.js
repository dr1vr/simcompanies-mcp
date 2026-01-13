import winston from 'winston';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { mkdirSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const logsDir = join(__dirname, '..', 'logs');

// Ensure logs directory exists
try {
  mkdirSync(logsDir, { recursive: true });
} catch (err) {
  // Directory might already exist
}

export const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ 
      filename: join(logsDir, 'error.log'), 
      level: 'error' 
    }),
    new winston.transports.File({ 
      filename: join(logsDir, 'activity.log') 
    }),
  ],
  // Silence console output during MCP operation to avoid stderr conflicts
  silent: false,
});

// Only log to stderr in non-MCP environments (when explicitly enabled)
if (process.env.DEBUG_SIMCOMPANIES === 'true') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    ),
    stream: process.stderr,
  }));
}
