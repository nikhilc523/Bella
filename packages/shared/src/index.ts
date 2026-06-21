// =============================================================
// @bella/shared — Shared TypeScript types
// =============================================================
// This package holds types (interfaces, enums, etc.) that BOTH
// the frontend (apps/web) and backend (apps/bff) need.
//
// Example: a ChatMessage type — the frontend sends it,
// the backend receives it. Both need to agree on the shape.
// Instead of copy-pasting, we define it here ONCE.
// =============================================================

export interface HealthResponse {
  status: 'ok' | 'error';
  timestamp: string;
}

// --- Phase 2: Chat types ---

// What the frontend sends to POST /api/chat
export interface ChatRequest {
  sessionId?: string; // optional — server generates one if missing
  text: string; // the user's message
}

// What POST /api/chat sends back
export interface ChatResponse {
  sessionId: string; // always returned so the frontend can reuse it
  reply: string; // the bot's answer
  intent: string; // which intent Dialogflow matched (e.g. "faq.financial_aid.disbursement")
  confidence: number; // how sure Dialogflow is (0.0 to 1.0)
}
