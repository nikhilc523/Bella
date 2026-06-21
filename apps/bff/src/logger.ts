// =============================================================
// Logger — structured JSON logging with pino
// =============================================================
// WHY THIS FILE EXISTS:
// console.log() is fine for learning, but in production you need
// "structured logs" — JSON objects with fields like requestId,
// intent, latencyMs. These let you search and filter logs
// (e.g. "show me all requests that took > 500ms").
//
// pino outputs one JSON object per log line. It's the fastest
// Node.js logger — important when you're logging every chat turn.
//
// Usage in other files:
//   import { logger } from './logger.js';
//   logger.info({ requestId, latencyMs }, 'detectIntent complete');
// =============================================================

import pino from 'pino';
import { config } from './config.js';

export const logger = pino({
  // In development, log everything (debug level and above).
  // In production, only log info and above (skip noisy debug lines).
  level: config.nodeEnv === 'development' ? 'debug' : 'info',
});
