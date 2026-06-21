// =============================================================
// BFF (Backend For Frontend) — Main Entry Point
// =============================================================
// This is the server that the React frontend talks to.
// It has two endpoints so far:
//   GET  /api/health — "am I alive?" check
//   POST /api/chat   — send a message → Dialogflow → get reply
//
// Coming later:
//   POST /api/webhook — receive callbacks from Dialogflow (Phase 4)
//   GET  /api/metrics — analytics dashboard data (Phase 5)
//
// Start with:  npm run dev --workspace=@bella/bff
// =============================================================

// IMPORTANT: config must be imported FIRST so dotenv loads
// before anything else tries to read process.env
import { config } from './config.js';

import express from 'express';
import type { HealthResponse } from '@bella/shared';
import { logger } from './logger.js';
import { chatRouter } from './routes/chat.js';

const app = express();

// --- Middleware ---
// express.json() tells Express: "when someone sends JSON in the
// request body, parse it automatically so I can use req.body"
app.use(express.json());

// --- Routes ---

// Health check — the simplest possible endpoint.
// Used by monitoring tools (and us) to confirm the server is running.
app.get('/api/health', (_req, res) => {
  const response: HealthResponse = {
    status: 'ok',
    timestamp: new Date().toISOString(),
  };
  res.json(response);
});

// Chat — the main endpoint. Receives user text, calls Dialogflow,
// returns the bot's reply. See routes/chat.ts for the full logic.
app.use('/api/chat', chatRouter);

// --- Start the server ---
app.listen(config.port, () => {
  logger.info({ port: config.port }, 'BFF running');
  logger.info({ url: `http://localhost:${config.port}/api/health` }, 'Health check');
  logger.info({ url: `http://localhost:${config.port}/api/chat` }, 'Chat endpoint');
});
