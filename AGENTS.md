# AGENTS.md

This file gives coding agents project-specific context. Keep it short and update it when workflows change.

## Project Overview

- Primary app or package: `apps/bff` (Node/Express backend), `apps/web` (React/Vite frontend)
- Main entry points: `apps/bff/src/index.ts`, `apps/web/src/main.tsx`
- Important directories: `packages/shared/` (shared TS types), `infra/` (docker-compose, migrations)

## Architecture Notes

- Module boundaries: web → bff only (never direct to Dialogflow); bff → Dialogflow CX + MySQL + Redis
- Generated or vendored code: none yet
- Sensitive areas: `apps/bff/.secrets/` (GCP service account key — gitignored, never commit)

## Commands

- Install: `npm install` (workspaces)
- Build: `npm run build` (from root)
- Test: `npm test`
- Typecheck or lint: `npm run typecheck && npm run lint`

## Fallow

- Use `fallow audit --format json --quiet` before committing AI-generated changes.
- Use `fallow dead-code --format json --quiet`, `fallow dupes --format json --quiet`, and `fallow health --format json --quiet` for targeted checks.
- Use `fallow list --entry-points --format json --quiet` and `fallow list --boundaries --format json --quiet` to inspect project shape.

<!-- generated:task-matrix:start -->

| When the agent is about to...     | Run                                                                                  |
| --------------------------------- | ------------------------------------------------------------------------------------ |
| delete an "unused" export or file | `fallow dead-code --trace <file>:<export>`                                           |
| delete an "unused" dependency     | `fallow dead-code --trace-dependency <name>`                                         |
| commit or open a PR               | `fallow audit --base <ref>`                                                          |
| prioritize refactoring            | `fallow health --hotspots --targets`                                                 |
| ask who owns code                 | `fallow health --ownership`                                                          |
| check untested-but-reachable code | `fallow health --coverage-gaps`                                                      |
| consolidate duplication           | `fallow dupes --trace dup:<fingerprint>`                                             |
| find feature flags                | `fallow flags`                                                                       |
| surface security candidates       | `fallow security`                                                                    |
| understand a finding              | `fallow explain <issue-type>`                                                        |
| scope a monorepo                  | `--workspace <glob> / --changed-workspaces <ref>` (global flags, prefix any command) |

<!-- generated:task-matrix:end -->

## Agent Rules

- Do not edit: `infra/migrations/*.sql` (once applied, migrations are immutable — create new ones)
- Always ask before: deleting files, changing `.env.example`, modifying docker-compose
- Preferred style: small typed modules, one responsibility per file, raw SQL (no ORM)
