> Personal practice project to mirror SEI's conversational-AI platform (Capella's "Ella" / Strayer's "Irving"). Goal: learn the real Dialogflow CX + Node + React shape before day one. Built locally, deployed to GCP. Feed this plan to Claude Code phase by phase.

## 1. Goal & scope

Build a small but architecturally-faithful student-support chatbot ("Ella-style"): a React web chat widget talking to a single Node.js backend, which runs messages through a **Dialogflow CX** agent, calls a **webhook** for live data, persists transcripts to **MySQL**, and exposes a tiny analytics view. This mirrors layers 1–7 of SEI's likely platform at small scale.

**Non-goals:** real student systems, real PII, multi-tenant brand switching, production auth. Use mock data.

## 2. Architecture (recap)

- **Web widget (React)** — dumb chat UI. Holds no AI credentials. Talks only to our Node server.
- **Node server (the "BFF")** — the only thing the browser talks to. Validates a mock session, owns the Dialogflow session, calls `detectIntent` server-side with the GCP service account, streams the reply back, logs every turn.
- **Dialogflow CX agent** — owns understanding + dialog state (intents, flows, pages, routes). Does NOT own business data — it calls a webhook when it needs real answers.
- **Webhook (Node, Cloud Function or same server)** — stateless fulfillment. Takes `studentId` from session, looks up mock data in MySQL, returns a structured answer.
- **MySQL** — students (mock), conversations, turns, kb_articles.
- **Redis** — session cache + rate limiting.
- **Analytics** — derive containment / escalation / top-unmatched from the turns table; small React view.

## 3. Tech stack

| Layer             | Choice                                                                              | Notes                                                                                             |
| ----------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Web               | React + Vite + TypeScript                                                           | Vite for fast local dev                                                                           |
| Server state      | **TanStack Query (React Query)**                                                    | chat send mutation, retries, loading/error states; keep input + message list in plain React state |
| Streaming         | WebSocket (`ws`) or SSE                                                             | start with plain request/response, add streaming in Phase 6                                       |
| Backend           | Node + Express + TypeScript                                                         | the BFF + webhook                                                                                 |
| Dialogflow        | `@google-cloud/dialogflow-cx`                                                       | server-side only                                                                                  |
| Validation        | `zod`                                                                               | validate inbound payloads                                                                         |
| DB                | MySQL 8 (`mysql2`)                                                                  | raw SQL migrations runner                                                                         |
| Cache             | Redis (`ioredis`)                                                                   | sessions + rate limit                                                                             |
| **Observability** | `pino` structured logs + per-turn `requestId`; optional OpenTelemetry → Cloud Trace | thread requestId BFF → Dialogflow → webhook                                                       |
| Container         | Docker + docker-compose                                                             | local: app + mysql + redis                                                                        |
| **CI/CD**         | **GitHub Actions**                                                                  | lint → typecheck → test → build → docker → deploy Cloud Run                                       |
| Tunnel            | ngrok or cloudflared                                                                | expose local webhook to Dialogflow                                                                |

> **GitLab note:** SEI uses GitLab CI/CD, not GitHub Actions. The concepts map 1:1 — GitHub `jobs`/`steps` ≈ GitLab `stages`/`jobs`, repo `secrets` ≈ GitLab CI/CD variables, both end in `gcloud run deploy`. Build on GitHub Actions for the free/easy path; skim a `.gitlab-ci.yml` example afterward so the vocabulary transfers.

## 4. Repo structure (monorepo)

```
ella-skeleton/
  apps/
    web/                 # React + Vite chat widget
    bff/                 # Node/Express: /api/chat + /api/webhook + /api/health
  packages/
    shared/              # shared TS types (ChatMessage, TurnLog, etc.)
  infra/
    docker-compose.yml   # mysql + redis (+ app in prod profile)
    migrations/          # *.sql migration files
  .github/workflows/ci.yml
  .env.example
  README.md
```

## 5. Prerequisites (you do these manually — Claude Code can't)

- [ ] Create a free **GCP project**, enable the **Dialogflow CX API**
- [ ] Create a **service account** with Dialogflow CX Client role; download JSON key to `apps/bff/.secrets/` (gitignored — never commit)
- [ ] Install: Node 20+, Docker, gcloud CLI, ngrok
- [ ] Create the Dialogflow CX **agent** in console (see §7) and note `PROJECT_ID`, `LOCATION`, `AGENT_ID`

## 6. Phased build plan

### Phase 0 — Scaffold & tooling

- [ ] Init monorepo (npm/pnpm workspaces), TypeScript, ESLint, Prettier
- [ ] `infra/docker-compose.yml` with MySQL 8 + Redis 7
- [ ] `.env.example` (see §11) and gitignored `.env`
- [ ] Simple SQL migration runner (`mysql2` + ordered files in `infra/migrations/`)
- [ ] `apps/bff` Express skeleton with `GET /api/health`
- [ ] `apps/web` Vite React skeleton rendering an empty chat shell
- [ ] Commit

### Phase 1 — Dialogflow CX agent (manual + documented)

- [ ] Create agent **Ella** (region `us-central1`)
- [ ] Build **Financial Aid** flow and **Advising** flow (see §7)
- [ ] Add intents, entities, and one webhook-enabled route
- [ ] Test in the CX simulator; record agent IDs in `.env`

### Phase 2 — BFF core (detectIntent)

- [ ] `POST /api/chat` → `{ sessionId, text }` → call CX `detectIntent` → return `{ reply, intent, confidence }`
- [ ] Session manager: generate/track `sessionId`; mock auth resolving a fake `studentId`
- [ ] Attach `studentId` as a CX **session parameter** (server-side only)
- [ ] `pino` logging with `requestId` per turn (latencyMs, intent, confidence)
- [ ] `zod`-validate the request body
- [ ] Commit

### Phase 3 — Web widget

- [ ] Chat UI: message list, input box, send button, typing indicator
- [ ] **TanStack Query** mutation → `/api/chat`; render loading / error / retry
- [ ] Render quick-reply chips and a "Talk to a human" button
- [ ] Plain React state for messages + input; Query for the server call
- [ ] Commit

### Phase 4 — Webhook fulfillment

- [ ] `POST /api/webhook` handling Dialogflow CX webhook request format
- [ ] Verify a shared-secret header (reject calls without it)
- [ ] Read `studentId` from session params; look up mock disbursement date in MySQL
- [ ] Return CX fulfillment response (text + optional session param updates)
- [ ] Tunnel via ngrok; register the webhook URL in the CX agent
- [ ] Wire the Financial Aid "disbursement date" route to call it
- [ ] Commit

### Phase 5 — Persistence & analytics

- [ ] Log every turn to `turns`; open/close rows in `conversations`; flag escalations
- [ ] `GET /api/metrics` → containment rate, escalation rate, top unmatched queries
- [ ] Small React analytics view consuming `/api/metrics` (TanStack Query)
- [ ] Commit

### Phase 6 — Streaming, hardening, CI/CD

- [ ] Swap `/api/chat` to WebSocket (or SSE) streaming for incremental replies
- [ ] Redis session cache + simple per-session rate limit
- [ ] Dockerfile for `bff`; production docker-compose profile
- [ ] `.github/workflows/ci.yml`: install → lint → typecheck → test → build → docker build → deploy Cloud Run
- [ ] Deploy BFF to **Cloud Run**, webhook to **Cloud Functions** (or keep on Cloud Run)
- [ ] Commit + tag `v1`

## 7. Dialogflow CX agent design

**Entities**

- `@sys.date` (built-in) for disbursement questions
- custom `@course_code` (e.g. `BUS-100`) for advising

**Intents (sample)**

- `faq.financial_aid.disbursement` — "when does my aid pay out", "financial aid disbursement date"
- `faq.financial_aid.status` — "is my fafsa processed"
- `faq.advising.drop_class` — "how do I drop a course"
- `request.human` — "talk to a person", "agent"

**Flows / pages**

- **Financial Aid flow** → page `Disbursement` with a route: if `faq.financial_aid.disbursement` matches → call webhook tag `getDisbursementDate` → respond with returned date.
- **Advising flow** → page `DropClass` returning policy text from `kb_articles`.
- **Escalation**: route on `request.human` OR no-match threshold exceeded → handoff message ("connecting you to a coach"), set `escalated = true`.

**Webhook**

- One webhook resource pointing at the tunnel/Cloud Function URL, secured by shared-secret header.

## 8. Data model (MySQL)

```sql
CREATE TABLE students (
  id            VARCHAR(36) PRIMARY KEY,
  name          VARCHAR(120),
  program       VARCHAR(120),
  enrollment    VARCHAR(40),
  aid_disbursement_date DATE
);

CREATE TABLE conversations (
  id          VARCHAR(36) PRIMARY KEY,
  session_id  VARCHAR(80) NOT NULL,
  channel     VARCHAR(20) DEFAULT 'web',
  started_at  DATETIME NOT NULL,
  ended_at    DATETIME NULL,
  escalated   TINYINT(1) DEFAULT 0
);

CREATE TABLE turns (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  conversation_id VARCHAR(36) NOT NULL,
  role            ENUM('user','bot') NOT NULL,
  text            TEXT,
  intent          VARCHAR(120),
  confidence      FLOAT,
  latency_ms      INT,
  request_id      VARCHAR(60),
  created_at      DATETIME NOT NULL
);

CREATE TABLE kb_articles (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  topic    VARCHAR(80),
  question VARCHAR(255),
  answer   TEXT
);
```

## 9. Observability spec

- `pino` JSON logs everywhere; one `requestId` (uuid) generated at the start of each turn in the BFF
- Propagate `requestId` to the webhook via `X-Request-Id` header so a single turn is traceable across services
- Log fields per turn: `requestId`, `sessionId`, `intent`, `confidence`, `latencyMs`, `escalated`
- Optional: OpenTelemetry Node SDK with Cloud Trace exporter; wrap the `detectIntent` call and the webhook call in spans
- Metrics are derived from the `turns` table — no separate metrics store needed at this scale

## 10. CI/CD (GitHub Actions)

Pipeline jobs: `install` → `lint` → `typecheck` → `test` → `build` → `docker-build` → `deploy`.

- Store GCP credentials as a repo **secret** (`GCP_SA_KEY`) or use Workload Identity Federation (preferred — no long-lived key)
- Deploy step: `gcloud run deploy ella-bff --image ... --region us-central1`
- **GitLab equivalent:** `.gitlab-ci.yml` with `stages: [test, build, deploy]`, the same `gcloud run deploy`, and credentials in CI/CD variables. Worth recreating once for transfer.

## 11. Environment variables (`.env.example`)

```
NODE_ENV=development
PORT=8080
GCP_PROJECT_ID=
DIALOGFLOW_LOCATION=us-central1
DIALOGFLOW_AGENT_ID=
GOOGLE_APPLICATION_CREDENTIALS=./apps/bff/.secrets/sa.json
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=ella
MYSQL_PASSWORD=ella
MYSQL_DATABASE=ella
REDIS_URL=redis://localhost:6379
WEBHOOK_SHARED_SECRET=change-me
```

## 12. Guardrails for Claude Code

- Build **phase by phase**; commit after each phase before moving on
- **Never** put the GCP service-account key, secrets, or `.env` in git — only `.env.example`
- The **browser must never** receive GCP credentials; all Dialogflow calls happen in the BFF
- The webhook must **verify the shared-secret header** before doing anything
- Keep mock student data clearly fake; no real PII anywhere
- Prefer small, typed modules; shared types live in `packages/shared`

## 13. Stretch goals

- Add a Dialogflow CX **Data Store agent** + **Generator** to answer open-ended FAQ from `kb_articles` (the generative/RAG hybrid — leans on your existing strengths)
- Add a **React Native** client pointing at the same BFF (proves the one-backend-serves-both point)
- Add CSAT capture (thumbs up/down per bot turn) and surface it in analytics
