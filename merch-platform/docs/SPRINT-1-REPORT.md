# Sprint 0–1 report

## Milestone checklist (PRD §31)

| Item | State |
| --- | --- |
| Create GitHub repository | Built in `merch-platform/` in the existing repo (D-01) |
| Set up Next.js and FastAPI | Done |
| Configure PostgreSQL and migrations | Done. Alembic `0001` holds the full core schema |
| Configure authentication | Done. Supabase JWT verification (HS256 and JWKS) plus a dev-only mode |
| Connect image-generation API | Done. OpenAI adapter, plus a mock provider for offline work and tests |
| Build prompt submission interface | Done (`/studio`) |
| Generate and display artwork | Done. Async job with polling, skeletons and a results gallery |
| Save designs to persistent storage | Done. Assets in storage, records in Postgres, versioning |
| Test generation failures and retries | Done. Automatic retries, dead-letter, and user-initiated retry |

## API delivered (`/api/v1`)

`GET/PATCH /users/me` · `POST /creators` · `GET/PATCH /creators/me` ·
`POST /designs/generate` · `GET /designs/generations/{id}` · `POST /designs/generations/{id}/retry` ·
`GET /designs/usage` · `GET /designs` · `POST /designs/upload` · `GET/PATCH/DELETE /designs/{id}` ·
`GET/POST /designs/{id}/versions` · `POST /designs/{id}/validate` · `GET /health`

## Verification

* **API:** 29 pytest tests against real Postgres 16, with the migration run down and up on every
  run. They cover the Sprint 1 test list:
  * valid and invalid generation requests
  * provider failure, automatic retry, dead-letter and user retry
  * non-retryable provider rejection
  * duplicate jobs (no duplicate designs)
  * quota accounting (failed generations are not charged)
  * IP-term blocking
  * upload type, size, spoofing and minimum dimensions
  * cross-user access returning 404 on every endpoint
  * forged and expired signed URLs
  * JWT expiry, audience, tampering and ignored role claims
  * suspended users
  * production config refusing dev auth
  * print-area DPI and bounds rules
  * the append-only ledger trigger

  `ruff` is clean.
* **Web:** lint, typecheck and production build pass.
* **End to end in a real browser** (Playwright with the API, worker and web app running):
  * sign in
  * a "Mickey Mouse" prompt is blocked with the reason shown
  * a valid prompt is queued, processed by the worker and shown as 4 transparent designs
  * save works, and the print check reports "Not print-ready · 91 DPI" for a T-shirt
  * My designs lists the designs, and the layout works at 390 px phone width
* **Not verified:**
  * `docker compose`: there was no Docker daemon available
  * the OpenAI adapter against the live API: no key was used, and it is covered only by its
    error-mapping design
  * Supabase sign-up and password reset: these need a Supabase project
  * R2 storage: it needs credentials

## Known gaps carried into Sprint 2

* Print resolution: see DECISIONS.md Q-01. This is the biggest product risk found so far.
* Text overlays (FR-023/024) are stored as `editor_state` on versions, but there is no visual
  editor yet. It belongs with the placement editor in Sprint 2.
* Generated images are not run through an image moderation API. Only prompts are screened.
* Rate limiting on endpoints (beyond the generation quota) is not done. It is planned for
  Sprint 5.
* There is no retention job to delete storage files for soft-deleted designs.
