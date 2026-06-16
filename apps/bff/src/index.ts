// =============================================================
// BFF (Backend For Frontend) — Main Entry Point
// =============================================================
// This is the server that the React frontend talks to.
// Right now it only has one endpoint: GET /api/health
// which just says "I'm alive."
//
// In later phases we'll add:
//   POST /api/chat    — send messages to Dialogflow (Phase 2)
//   POST /api/webhook — receive callbacks from Dialogflow (Phase 4)
//   GET  /api/metrics — analytics dashboard data (Phase 5)
//
// Start with:  npm run dev --workspace=@bella/bff
// =============================================================

import express from 'express';
import type { HealthResponse } from '@bella/shared';

const app = express();
const PORT = process.env.PORT || 8080;

// --- Middleware ---
// express.json() tells Express: "when someone sends JSON in the
// request body, parse it automatically so I can use req.body"
app.use(express.json());

// --- Routes ---

// Health check — the simplest possible endpoint.
// Used by monitoring tools (and us) to confirm the server is running.
// When you visit http://localhost:8080/api/health, you get back:
//   { "status": "ok", "timestamp": "2026-06-14T..." }
app.get('/api/health', (_req, res) => {
  const response: HealthResponse = {
    status: 'ok',
    timestamp: new Date().toISOString(),
  };
  res.json(response);
});

// --- Start the server ---
app.listen(PORT, () => {
  console.log(`BFF running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
