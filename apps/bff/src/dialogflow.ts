// =============================================================
// Dialogflow CX — detectIntent wrapper
// =============================================================
// WHY THIS FILE EXISTS:
// This is the core of the chatbot pipeline. It takes the user's
// text, sends it to your Dialogflow CX agent (the AI brain you
// built in Phase 1), and returns the bot's reply.
//
// Key concept: "detectIntent" is Dialogflow's API for
// "here's what the user said — what do they want (intent)
//  and what should the bot say back (response)?"
//
// Everything here runs SERVER-SIDE. The browser never touches
// GCP credentials — it only talks to our Express API.
// =============================================================

import { SessionsClient } from '@google-cloud/dialogflow-cx';
import { config } from './config.js';
import { logger } from './logger.js';

// Create the Dialogflow CX client ONCE at startup.
// It reuses the same connection for all requests (efficient).
// It reads GOOGLE_APPLICATION_CREDENTIALS from the environment
// to authenticate with your GCP service account.
const cxClient = new SessionsClient({
  apiEndpoint: `${config.dialogflowLocation}-dialogflow.googleapis.com`,
});

// The shape we return from detectIntent
export interface DetectIntentResult {
  reply: string;
  intent: string;
  confidence: number;
}

/**
 * Send the user's text to Dialogflow CX and get the bot's reply.
 *
 * @param sessionId  - Groups messages in one conversation
 * @param text       - What the user typed
 * @param studentId  - Attached as a session parameter (server-side only)
 *                     so the webhook (Phase 4) can look up this student
 */
export async function detectIntent(
  sessionId: string,
  text: string,
  studentId: string,
): Promise<DetectIntentResult> {
  // Build the "session path" — a long string that tells Dialogflow
  // exactly which project + agent + conversation this belongs to.
  // Example: "projects/my-project/locations/us-central1/agents/abc123/sessions/xyz789"
  const sessionPath = cxClient.projectLocationAgentSessionPath(
    config.gcpProjectId,
    config.dialogflowLocation,
    config.dialogflowAgentId,
    sessionId,
  );

  // Call detectIntent — "here's what the user said, what should the bot do?"
  const [response] = await cxClient.detectIntent({
    session: sessionPath,
    queryInput: {
      text: { text },
      // Language code is required by the API
      languageCode: 'en',
    },
    // Attach studentId as a session parameter.
    // This travels server-side only — Dialogflow stores it in the session
    // and passes it to the webhook when triggered.
    queryParams: {
      parameters: {
        fields: {
          studentId: { stringValue: studentId },
        },
      },
    },
  });

  // Extract the bot's reply from the response.
  // responseMessages is an array of message objects. Each may have
  // a .text.text array (yes, text.text — Dialogflow's naming is odd).
  const messages = response.queryResult?.responseMessages ?? [];
  const reply = messages
    .map((msg) => msg.text?.text?.join(' ') ?? '')
    .filter(Boolean)
    .join(' ');

  // Extract which intent was matched and how confident Dialogflow is.
  const match = response.queryResult?.match;
  const intent = match?.intent?.displayName ?? 'NO_MATCH';
  const confidence = match?.confidence ?? 0;

  logger.debug({ sessionId, intent, confidence }, 'detectIntent result');

  return { reply: reply || "I didn't understand that. Could you rephrase?", intent, confidence };
}
