-- =============================================================
-- Migration 002: Create the "conversations" table
-- =============================================================
-- Each time a student opens the chat widget and starts talking,
-- that's one "conversation." We track when it started, when it
-- ended, and whether it had to be escalated to a human.
-- =============================================================

CREATE TABLE IF NOT EXISTS conversations (
  id          VARCHAR(36) PRIMARY KEY,              -- UUID
  session_id  VARCHAR(80) NOT NULL,                 -- Dialogflow session ID
  channel     VARCHAR(20) DEFAULT 'web',            -- where the chat happened (always "web" for us)
  started_at  DATETIME    NOT NULL,                 -- when the conversation began
  ended_at    DATETIME    NULL,                     -- when it ended (NULL = still active)
  escalated   TINYINT(1)  DEFAULT 0                 -- 0 = bot handled it, 1 = sent to human
);
