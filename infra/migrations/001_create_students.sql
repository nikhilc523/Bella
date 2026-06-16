-- =============================================================
-- Migration 001: Create the "students" table
-- =============================================================
-- This table holds FAKE student data (no real PII).
-- The chatbot uses it to look up info like "when is my aid
-- disbursement date?" when a student asks.
-- =============================================================

CREATE TABLE IF NOT EXISTS students (
  id                    VARCHAR(36) PRIMARY KEY,   -- UUID, unique per student
  name                  VARCHAR(120),              -- fake name
  program               VARCHAR(120),              -- e.g. "BS Computer Science"
  enrollment            VARCHAR(40),               -- e.g. "active", "graduated"
  aid_disbursement_date DATE                       -- when financial aid pays out
);

-- Insert some fake students so we have data to test with
INSERT IGNORE INTO students (id, name, program, enrollment, aid_disbursement_date) VALUES
  ('stu-001', 'Alex Rivera',    'BS Computer Science',    'active',    '2026-08-15'),
  ('stu-002', 'Jordan Smith',   'MBA Business Admin',     'active',    '2026-09-01'),
  ('stu-003', 'Sam Patel',      'MS Data Analytics',      'active',    '2026-08-15'),
  ('stu-004', 'Casey Morgan',   'BA Psychology',          'graduated', NULL),
  ('stu-005', 'Taylor Johnson', 'BS Information Systems',  'active',    '2026-10-01');
