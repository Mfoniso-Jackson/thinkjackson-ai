# Decision log

Decisions made during implementation, and decisions that still need the founder.

## Made

**D-01: Code lives in `merch-platform/` inside the `thinkjackson-ai` repo for now.**
It is self-contained, and the site's tsconfig and eslint exclude it. Move it to a dedicated repo
once the brand is chosen. Nothing needs to change except the CI workflow path.

**D-02: Synchronous SQLAlchemy and providers.**
FastAPI runs sync endpoints in a thread pool, and the worker is a simple loop. This is simpler to
test and reason about at MVP volumes. The provider interface matches PRD §12C, minus `async`.

**D-03: Postgres-backed job queue instead of Redis.**
This means one less service to run and pay for. Jobs enqueue in the same transaction as the
business change, so a job is never lost or orphaned. Revisit above roughly 50 jobs a second.
`REDIS_URL` is no longer needed.

**D-04: Supabase Auth for identity, with roles in our DB.**
We never handle passwords. The API trusts only the token's `sub` and `email`.

**D-05: Generation billing policy.**
Requested images are reserved against a rolling 24-hour quota (`GENERATION_DAILY_IMAGE_LIMIT`,
default 40) when queued. A failed generation releases its reservation. Completed generations
write `ai_usage` rows with provider cost, which feed per-order AI allocation later.

**D-06: Content screening is a first-line keyword screen.**
It blocks prompts and titles that name well-known brands, characters or prohibited content.
Uploads require an explicit rights confirmation, which is stored on the design. This is not IP
clearance: products still need moderation before publication (Sprint 3 and 5).

**D-07: Soft delete for designs.**
Products and orders may reference a design, and orders must stay reproducible (PRD §13.4).
Physical file deletion belongs to a retention job that is not yet written.

## Needs a founder decision

**Q-01: Print resolution vs AI output size (affects Sprint 2).**
AI image APIs return about 1024–1536 px. A T-shirt front print area (about 12×16 in) needs about
3600×4800 px for 300 DPI. At full size, a 1024 px image is about 91 DPI, which the print check
correctly marks as not print-ready. The options are:
(a) add an AI upscaling step (for example a Real-ESRGAN-class model, about 4×) after generation,
(b) default to smaller placements such as a chest print or a mug, or
(c) both. **Recommended: (c).** Validate with physical samples before launch.

**Q-02: Seller of record and VAT (PRD §2.3, §30.3).**
This blocks Sprint 4 going live, not building it.

**Q-03: Creator earnings formula (PRD §8).**
Sprint 4 will implement it as a versioned rule. The numbers are needed before launch.

**Q-04: Brand name.**
"Merch Studio" is a placeholder in the UI only.

**Q-05: Positioning: fan-designed drops (proposed).**
Lead with community-designed, time-limited drops, backed by a print-quality guarantee. This
reshapes Sprints 2–5; see DIFFERENTIATION-PLAYBOOK.md. Validate with gates G1 (interviews) and
G2 (a manual pilot) before building the Drops features.
