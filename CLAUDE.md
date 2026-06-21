# Bella — Project Instructions for Claude Code

## What is this project?

Bella is a personal learning project that mirrors SEI's (Strategic Education Inc) conversational-AI
chatbot platform — Capella's "Ella" and Strayer's "Irving". It's a student-support chatbot built with
React + Node.js + Dialogflow CX + MySQL, deployed to GCP.

Full architecture and phased plan lives in `Bella.md`.

---

## How to work with me (the user)

### I'm learning — go slow

- I am a **beginner to enterprise-level patterns**. I know basic coding but enterprise architecture
  (monorepos, BFF pattern, webhooks, structured logging, Docker, CI/CD) is new to me.
- **Write very small portions of code at a time.** One file, or even one function, per step.
  Do NOT dump 5 files in one go.
- After creating or editing each file, **explain WHY that file exists and what it does** in
  simple, plain English. Assume I've never seen this pattern before.
- Think of yourself as a **teacher who also writes the code**. The code is the lesson.

### Teaching rules

1. **Before writing code** — tell me what you're about to create and why, in 1-2 sentences.
2. **After writing code** — explain what just happened. What does this file do? Why do we need it?
   How does it connect to the rest? Use analogies if it helps.
3. **No jargon without explanation.** If you use a term like "BFF", "middleware", "monorepo",
   "webhook", etc., define it the first time in plain English.
4. **One concept at a time.** Don't introduce Docker AND TypeScript config AND ESLint in the
   same step. Break them apart.
5. **Show the "map" often.** Periodically remind me where we are in the overall plan
   (which phase, which step) and how the piece we just built fits into the bigger picture.

### Code style

- Prefer **small, typed modules** — one responsibility per file.
- Shared TypeScript types live in `packages/shared/`.
- Use `zod` for validation, `pino` for logging.
- Raw SQL migrations (no ORM). Migration files go in `infra/migrations/`.

### Safety guardrails

- **NEVER** put secrets, `.env`, or GCP service-account keys in git. Only `.env.example`.
- The **browser must never** receive GCP credentials — all Dialogflow calls happen server-side in the BFF.
- The webhook must **verify the shared-secret header** before doing anything.
- Keep mock student data clearly fake. No real PII anywhere.

### Build cadence

- Follow the **phased plan in `Bella.md`** (Phase 0 through Phase 6).
- Build **one phase at a time**. Within each phase, go **one small step at a time**.
- Commit after each phase is complete (user will ask for commits).
- Don't skip ahead to later phases.

### Hooks (automatic safety gates)

Two hooks run automatically via `.claude/settings.json` — you don't need to call them:

1. **Security scanner** (`.claude/hooks/security-scan.sh`) — blocks writing to `.env`/`.pem`/`.key`
   files, blocks `git add .` / `git add -A`, and scans content for hardcoded API keys or passwords.
2. **Pre-commit lint** (`.claude/hooks/pre-commit-lint.sh`) — before any `git commit`, runs ESLint
   on staged `.ts`/`.tsx` files. Blocks commit if ESLint finds errors.

These hooks use **exit code 2** to block actions. If blocked, fix the issue and retry.

### Security skills (Trail of Bits)

74 security skills from Trail of Bits are installed in `.agents/skills/`. Key ones:

- **semgrep** — static analysis for known vulnerability patterns
- **codeql** — deep cross-file security analysis
- **differential-review** — security-focused PR review

These activate automatically when doing security-related work.

### Linting and formatting

- **ESLint** (`eslint.config.mjs`) — catches code mistakes. Run: `npm run lint`
- **Prettier** (`.prettierrc`) — enforces consistent formatting. Run: `npm run format`
- Fix lint errors: `npm run lint:fix`
- Check formatting: `npm run format:check`

### Code quality with Fallow

Fallow (`fallow`) is installed as a dev dependency. It's a codebase intelligence tool that catches
unused code, duplication, complexity issues, and architecture violations — **before** they become problems.

**When to run it:**

- Before committing: `npx fallow audit` — checks what changed for issues
- To find dead code: `npx fallow dead-code` — unused exports, files, dependencies
- To find copy-paste: `npx fallow dupes` — duplicate code blocks
- To check complexity: `npx fallow health` — functions that are too complex

**Rules:**

- Fix any `error`-level fallow findings before committing.
- `warn`-level findings: fix if easy, otherwise note for the user.
- See `AGENTS.md` for the full task matrix of when to run which fallow command.
- Config lives in `.fallowrc.json`.

### When in doubt

- Ask me before making big decisions.
- If something has multiple approaches, explain the options briefly and let me pick.
- If I seem confused, slow down further — not speed up.
