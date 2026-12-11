# Architecture

## Shape

A modular monolith with an asynchronous worker (PRD §10).

```
 Browser ──► Next.js (apps/web) ──► FastAPI /api/v1 (services/api) ──► PostgreSQL
                                        │            ▲                    ▲
                                        │ enqueue    │ claim (SKIP LOCKED) │
                                        ▼            │                    │
                                     jobs table ◄── Worker ───────────────┘
                                                     │
                                  ┌──────────────────┼──────────────────┐
                                  ▼                  ▼                  ▼
                        Image provider adapter   Storage adapter   (Printify, Stripe: Sprint 2/4)
                        (mock | OpenAI)          (local | R2)
```

* **Web** talks only to our API. It never holds a provider secret. Everything it ships is a
  `NEXT_PUBLIC_*` value.
* **API** owns business rules, authorisation and money. Each module (`app/modules/*`) exposes a
  router and a service. Modules use integrations only through adapters (`app/integrations/*`).
* **Worker** (`python -m app.workers.run`) runs anything slow or external: AI generation now,
  supplier submission and webhook processing later.
* **Postgres** is the system of record. **Object storage** holds files. Metadata lives in `assets`.

## Rules enforced in code

| PRD rule | Where |
| --- | --- |
| No secrets in the frontend | `app/config.py` is server-only. The web env has only public values |
| Every integration behind an adapter | `integrations/image_generation`, `integrations/storage` |
| AI generation is asynchronous | `POST /designs/generate` returns `202` with `queued`. The worker does the work |
| Failed jobs go to a dead-letter state | `jobs.status = 'dead'`, plus the handler's `on_dead` hook (`workers/queue.py`) |
| Jobs are idempotent | Handlers check the entity state first. `jobs.dedupe_key` is unique |
| Money is integer pence, timestamps UTC | Schema `*_minor BIGINT`, `TIMESTAMPTZ` |
| Financial ledger is append-only | DB trigger `forbid_mutation` on `earnings_ledger` and `audit_logs` |
| Separate payment and fulfilment status | `orders.payment_status`, `orders.fulfilment_status` |
| Roles come from the DB, not the token | `modules/auth/service.py` ignores token role claims |
| Signed access to private artwork | `Storage.signed_url`: R2 presigned URLs, or HMAC-signed local URLs |
| Ownership checks don't leak existence | Other users' resources return `404`, not `403` |

## Authentication

Supabase Auth handles registration, login, logout and password reset in the browser. The API
verifies the access token on every request: HS256 with `SUPABASE_JWT_SECRET`, or ES256/RS256 via
the project JWKS. A `users` row is created the first time a token is seen. Choosing "Sell"
creates a `creator_profiles` row and upgrades the role to `creator`. Only the database can make
someone an admin.

## Job queue

`jobs` is a Postgres table claimed with `SELECT … FOR UPDATE SKIP LOCKED`, so any number of
workers can run. A failure is retried with exponential backoff (5s, 10s, 20s … capped at 10 min)
up to `max_attempts`. An error marked non-retryable, such as a provider content rejection, goes
straight to `dead`. Jobs stuck in `running` for over 15 minutes, for example after a worker
crash, are returned to the queue. `requeue_dead()` backs the admin "retry" action (ADM-03).

This replaces Redis for the MVP (see DECISIONS.md, D-03).

## Schema

Migration `0001` creates the full PRD §13.3 schema (users through webhook events), plus `jobs`,
`ai_usage` and `audit_logs`. Later sprints add ORM models for tables as they start using them.
Carts and refunds come in Sprint 4.
