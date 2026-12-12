# Merch Platform (working title)

AI-powered merchandise commerce for the UK: generate artwork, put it on T-shirts, hoodies, mugs
and tote bags, sell through creator storefronts, and fulfil through Printify.

The product spec is the PRD & Engineering Blueprint v1.0. This folder implements it as a
**modular monolith**: one API, one Postgres database, one background worker, and one web app.

> This lives inside the `thinkjackson-ai` repo for now and is fully self-contained. Nothing here
> is imported by the ThinkJackson site, and the site's TypeScript and ESLint configs exclude this
> folder. To move it to its own repository later, copy the folder and the
> `.github/workflows/merch-platform.yml` workflow.

## Status

| Sprint | Scope | State |
| --- | --- | --- |
| 0 | Foundation: repo layout, FastAPI, Next.js, Postgres, migrations, CI, local stack | Done |
| 1 | Auth, creator profile, AI Design Studio, uploads, versions, quotas, worker | Done (backend + core UI) |
| 2 | Printify catalogue, product studio, mockups, pricing engine | Not started |
| 3 | Storefronts, publishing, collections | Not started (schema in place) |
| 4 | Cart, Stripe Checkout, orders, Printify fulfilment, earnings | Not started (schema in place) |
| 5 | Admin, reconciliation, notifications | Not started |
| 6 | Beta and launch | Not started |

Market research: [docs/MARKET-RESEARCH.md](docs/MARKET-RESEARCH.md). Differentiation playbook: [docs/DIFFERENTIATION-PLAYBOOK.md](docs/DIFFERENTIATION-PLAYBOOK.md). See [docs/SPRINT-1-REPORT.md](docs/SPRINT-1-REPORT.md) for what was built, what was verified and
the open decisions.

## Layout

```
merch-platform/
├── apps/web/                 Next.js 15 app (landing, login, studio, my designs)
├── services/api/             FastAPI modular monolith
│   ├── app/
│   │   ├── modules/          auth, users, creators, designs, content_policy, audit
│   │   ├── integrations/     image_generation (mock, openai), storage (local, R2)
│   │   ├── workers/          Postgres job queue + worker entry point
│   │   └── database/         SQLAlchemy models and sessions
│   ├── migrations/           Alembic (0001 = full core schema from PRD §13)
│   └── tests/                pytest against a real Postgres
├── infrastructure/docker/    API image
├── docs/                     Architecture, decisions, Sprint 1 report
└── docker-compose.yml        db + api + worker + web
```

## Running locally

Requirements: Python 3.12+, [uv](https://docs.astral.sh/uv/), Node 22, PostgreSQL 16.

```bash
# 1. Database
createdb merch_dev

# 2. API
cd services/api
cp ../../.env.example .env           # defaults work offline: mock AI, local storage, dev auth
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload --port 8000

# 3. Worker (second terminal; processes AI generations)
cd services/api && uv run python -m app.workers.run

# 4. Web (third terminal)
cd apps/web
cp .env.example .env.local
npm install
npm run dev                          # http://localhost:3001
```

With `NEXT_PUBLIC_DEV_AUTH=true` and no Supabase keys, any email signs you in. This needs
`AUTH_DEV_MODE=true` on the API, which refuses to start with it in staging or production.

Alternatively, run `docker compose up --build` (see the compose file). The compose stack has not
been tested yet: Docker wasn't available in the environment where it was written.

To use real AI images, set `IMAGE_PROVIDER=openai` and `OPENAI_API_KEY`.

## Tests and checks

```bash
cd services/api
createdb merch_test
uv run pytest                        # migrates the test DB down and up, then runs all tests
uv run ruff check . && uv run ruff format --check .

cd apps/web
npm run lint && npm run typecheck && npm run build
```

CI runs all of the above (`.github/workflows/merch-platform.yml`) on changes under this folder.
