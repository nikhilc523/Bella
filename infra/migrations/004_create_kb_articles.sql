-- =============================================================
-- Migration 004: Create the "kb_articles" table
-- =============================================================
-- "KB" stands for Knowledge Base. These are FAQ-style articles
-- the bot can use to answer common questions (like "how do I
-- drop a class?"). The webhook looks up answers here.
-- =============================================================

CREATE TABLE IF NOT EXISTS kb_articles (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  topic    VARCHAR(80),           -- category: "advising", "financial_aid", etc.
  question VARCHAR(255),          -- the question students ask
  answer   TEXT                   -- the answer the bot gives
);

-- Insert some starter FAQ content
INSERT IGNORE INTO kb_articles (topic, question, answer) VALUES
  ('advising',      'How do I drop a class?',
   'To drop a class, log into your student portal, go to Registration > Course Schedule, select the course, and click "Drop." Drops before the census date receive a full refund. After the census date, you may receive a W grade. Contact your academic coach if you need help.'),

  ('advising',      'How do I change my program?',
   'To change your program or major, schedule a meeting with your academic advisor through the student portal. They will review your credits, discuss your goals, and submit the change request. Allow 5-7 business days for processing.'),

  ('financial_aid', 'How do I check my FAFSA status?',
   'Log into your student portal and go to Financial Aid > Application Status. You can also check directly at studentaid.gov. Processing typically takes 3-5 business days after submission.'),

  ('financial_aid', 'What happens if I fail a class?',
   'Failing a class can affect your Satisfactory Academic Progress (SAP), which may impact your financial aid eligibility. Contact your academic coach to discuss your options, which may include retaking the course or filing an SAP appeal.');
