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

// We'll add real types in Phase 2. For now, just export something
// so TypeScript knows this package exists.
export interface HealthResponse {
  status: 'ok' | 'error';
  timestamp: string;
}
