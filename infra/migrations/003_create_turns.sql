-- =============================================================
-- Migration 003: Create the "turns" table
-- =============================================================
-- A "turn" is a single message in a conversation — either from
-- the user or from the bot. This is the most important table
-- for analytics: we can count intents, measure response times,
-- and find questions the bot couldn't answer.
-- =============================================================

CREATE TABLE IF NOT EXISTS turns (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY, -- auto-incrementing ID
  conversation_id VARCHAR(36)    NOT NULL,           -- which conversation this belongs to
  role            ENUM('user','bot') NOT NULL,       -- who sent this message
  text            TEXT,                               -- the actual message content
  intent          VARCHAR(120),                       -- what Dialogflow thought the user meant
  confidence      FLOAT,                              -- how sure Dialogflow was (0.0 to 1.0)
  latency_ms      INT,                                -- how long the response took in milliseconds
  request_id      VARCHAR(60),                        -- ties this turn to logs for debugging
  created_at      DATETIME       NOT NULL             -- when this message was sent
);
