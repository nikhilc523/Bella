// =============================================================
// Session Manager — track chat sessions & mock auth
// =============================================================
// WHY THIS FILE EXISTS:
// Dialogflow CX uses a "session ID" to track a conversation.
// Think of it like a phone call ID — it groups all the messages
// in one conversation together so Dialogflow remembers context.
//
// This module does two things:
// 1. Generate or reuse session IDs
// 2. Mock authentication — resolve "who is this user?" to a fake
//    student ID. In production this would check a real auth token.
//
// The studentId is attached to the Dialogflow session (server-side
// only) so the webhook can look up that student's records.
// The browser NEVER sees the studentId or GCP credentials.
// =============================================================

import { v4 as uuidv4 } from 'uuid';

// In-memory store of active sessions.
// Key: sessionId, Value: session metadata.
// This is fine for local dev. In production, you'd use Redis (Phase 6).
interface SessionData {
  studentId: string;
  createdAt: Date;
}

const sessions = new Map<string, SessionData>();

/**
 * Return the provided sessionId if given, or generate a new one.
 * Either way, ensure it's tracked in our session store.
 */
export function getOrCreateSessionId(providedId?: string): string {
  const sessionId = providedId || uuidv4();

  // If this is a brand-new session, register it
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, {
      studentId: resolveStudentId(),
      createdAt: new Date(),
    });
  }

  return sessionId;
}

/**
 * Look up the studentId for a given session.
 * Falls back to the mock ID if the session isn't found (shouldn't happen).
 */
export function getStudentId(sessionId: string): string {
  return sessions.get(sessionId)?.studentId ?? resolveStudentId();
}

/**
 * Mock auth — always returns a hardcoded fake student ID.
 * In a real app, this would validate a JWT or session cookie
 * and return the real student's ID from the database.
 */
function resolveStudentId(): string {
  return 'stu-mock-001';
}
