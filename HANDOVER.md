# Handover — Phase 2 Planning

## What is Bella?

A personal learning project mirroring SEI's (Capella/Strayer) student-support chatbot. Full plan lives in `Bella.md`. User is a beginner to enterprise patterns — follow teaching rules in `CLAUDE.md`.

## Completed Phases

### Phase 0 — Scaffold & tooling (committed)

- Monorepo with npm workspaces: `apps/bff`, `apps/web`, `packages/shared`
- Express skeleton at `apps/bff/src/index.ts` with `GET /api/health`
- Vite React skeleton at `apps/web/`
- Shared types in `packages/shared/`
- `infra/docker-compose.yml` (MySQL 8 + Redis 7)
- `.env.example`, ESLint, Prettier, security hooks

### Phase 1 — Dialogflow CX agent (done in console, not committed)

- Agent name: **Bella**, region: `us-central1`
- **Project ID:** `angelic-booster-499603-d9`
- **Agent ID:** `ea622d3b-d4f5-4efb-8417-d4756a2dfe48`
- These values are recorded in the user's local `.env` file

**Intents created (4):**

1. `faq.financial_aid.disbursement` — "when does my aid pay out"
2. `faq.financial_aid.status` — "is my fafsa processed"
3. `faq.advising.drop_class` — "how do I drop a course"
4. `request.human` — "talk to a person"

**Entities:** `@course_code` (custom, e.g. `BUS-100`)

**Flows & pages:**

- **Financial Aid** flow → `Disbursement` page (webhook-enabled, tag `getDisbursementDate`) + `Status` page (static response)
- **Advising** flow → `DropClass` page (static response)
- All pages route back to `Default Start Flow > Start Page` via `true` condition
- Default Start Flow routes `faq.financial_aid.*` intents → Financial Aid flow, `faq.advising.drop_class` → Advising flow

**Webhook resource:** `bella-webhook` with placeholder URL, `X-Webhook-Secret` header set to `change-me`

## What to build next — Phase 2 (BFF core / detectIntent)

From `Bella.md`:

- `POST /api/chat` → `{ sessionId, text }` → call CX `detectIntent` → return `{ reply, intent, confidence }`
- Session manager: generate/track `sessionId`; mock auth resolving a fake `studentId`
- Attach `studentId` as a CX session parameter (server-side only)
- `pino` logging with `requestId` per turn (latencyMs, intent, confidence)
- `zod`-validate the request body
- Commit

**Current BFF state:**

- `apps/bff/src/index.ts` — Express app with only `GET /api/health`
- `apps/bff/package.json` — has express, dotenv, mysql2. Missing: `@google-cloud/dialogflow-cx`, `pino`, `zod`, `uuid`
- No `.env` loading yet (dotenv installed but not called)

**Key constraints:**

- Browser must NEVER receive GCP credentials — all Dialogflow calls server-side in BFF
- Shared types go in `packages/shared/`
- One small file/function at a time, explain each one
