// =============================================================
// Config — load .env and export a typed config object
// =============================================================
// WHY THIS FILE EXISTS:
// Instead of writing process.env.SOMETHING everywhere, we load
// all environment variables HERE, validate them, and export one
// object. If a required variable is missing, the server crashes
// immediately with a clear message — not 5 minutes later when
// Dialogflow silently fails.
//
// This is called "fail fast" — crash at startup, not at runtime.
// =============================================================

import path from 'node:path';
import dotenv from 'dotenv';

// Load .env from the repo root.
// The BFF lives at apps/bff/, so we go up two levels to reach
// the repo root where .env lives.
dotenv.config({
  path: path.resolve(import.meta.dirname, '../../../.env'),
});

// Helper: read an env var, throw if it's missing
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const config = {
  // App
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 8080,

  // Dialogflow CX — all three are required
  gcpProjectId: required('GCP_PROJECT_ID'),
  dialogflowLocation: required('DIALOGFLOW_LOCATION'),
  dialogflowAgentId: required('DIALOGFLOW_AGENT_ID'),

  // Webhook secret (needed in Phase 4, but good to load now)
  webhookSecret: process.env.WEBHOOK_SHARED_SECRET || 'change-me',
};
