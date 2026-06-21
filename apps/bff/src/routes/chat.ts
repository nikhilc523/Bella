// =============================================================
// Chat Route — POST /api/chat
// =============================================================
// WHY THIS FILE EXISTS:
// This is the HTTP endpoint the frontend calls to send a message.
// It's the "orchestrator" — it doesn't do much itself, but it
// coordinates all the pieces:
//
//   1. Validate the request body (zod)
//   2. Get or create a session ID
//   3. Look up the student ID (mock auth)
//   4. Call Dialogflow CX (detectIntent)
//   5. Log the result (pino)
//   6. Send the response back
//
// This pattern — "thin route handler that delegates to modules" —
// keeps each file focused on one thing.
// =============================================================

import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import type { ChatResponse } from '@bella/shared';
import { logger } from '../logger.js';
import { getOrCreateSessionId, getStudentId } from '../session.js';
import { detectIntent } from '../dialogflow.js';

// --- Request validation schema ---
// zod lets us define "what a valid request looks like" and
// automatically reject anything that doesn't match.
const chatRequestSchema = z.object({
  sessionId: z.string().optional(),
  text: z.string().min(1, 'Message cannot be empty').max(1000, 'Message too long'),
});

// --- Create the router ---
// A Router is like a mini Express app that handles a group of
// related endpoints. We'll mount this at /api/chat in index.ts.
const chatRouter = Router();

chatRouter.post('/', async (req, res) => {
  // Generate a unique requestId for this turn.
  // This ID travels through every log line so you can trace
  // one user message through the entire system.
  const requestId = uuidv4();
  const startTime = Date.now();

  // Step 1: Validate the request body
  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    logger.warn({ requestId, errors: parsed.error.issues }, 'Invalid chat request');
    res.status(400).json({
      error: 'Invalid request',
      details: parsed.error.issues,
    });
    return;
  }

  const { text, sessionId: providedSessionId } = parsed.data;

  // Step 2: Get or create a session
  const sessionId = getOrCreateSessionId(providedSessionId);

  // Step 3: Look up the student (mock auth for now)
  const studentId = getStudentId(sessionId);

  try {
    // Step 4: Call Dialogflow CX
    const result = await detectIntent(sessionId, text, studentId);

    const latencyMs = Date.now() - startTime;

    // Step 5: Log the turn (structured JSON — searchable in production)
    logger.info(
      {
        requestId,
        sessionId,
        intent: result.intent,
        confidence: result.confidence,
        latencyMs,
      },
      'chat turn complete',
    );

    // Step 6: Send the response
    const response: ChatResponse = {
      sessionId,
      reply: result.reply,
      intent: result.intent,
      confidence: result.confidence,
    };
    res.json(response);
  } catch (err) {
    const latencyMs = Date.now() - startTime;
    logger.error({ requestId, sessionId, latencyMs, err }, 'detectIntent failed');
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

export { chatRouter };
