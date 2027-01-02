# Portfolio audit and roadmap

Audit of the site against the portfolio brief (AI Engineer, Independent Researcher, Founder), done on 1 January 2027 at commit `92dc753`. The site is not starting from scratch: most of the brief's infrastructure already exists. The gaps are positioning, evidence on the page, and a few SEO defects.

## What already exists

- **Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind, MDX essays, Supabase (22 tables, row-level security on all), Vercel with analytics and cron, Resend newsletter.
- **Research:** the flagship programme at `/research/computational-superstition`, linked to the public repository `noncausal-stabilization-rl`, four essays, and idea-graph nodes.
- **Ventures:** seven ventures in `data/ventures.ts` with stage, problem, customer, risks, asks and repository links; a page and deck for each at `/projects/[slug]`.
- **Distribution:** per-page metadata and canonical URLs, Open Graph and Twitter images, `robots.ts`, `sitemap.ts`, an RSS feed, Person and WebSite structured data, a newsletter, and 17 analytics events.
- **Conversion:** a contact form with intent routing and lead scoring into `sales_leads`, an investor brief, consulting, `/submit` and `/ask`.
- **Quality:** lint, type check, 16 tests and a build in CI.

## Gaps against the brief

| Area | Gap | Priority |
|---|---|---|
| Positioning | Homepage and metadata said "intelligence observatory", not the stated identity | Done in this pass |
| Research evidence | Flagship page described a future agenda; the repository has completed, pre-registered results, and the page did not link to the code | Done in this pass |
| SEO | Sitemap listed `/rss.xml` as a page, missed `/entities`, `/discoveries`, `/ask`, `/submit` and dynamic entity and discovery pages, and stamped every page as changed on every build | Done in this pass |
| SEO | Essays had no Article structured data or article Open Graph type; RSS had no self link | Done in this pass |
| Profiles | GitHub was in structured data but not shown to visitors | Done in this pass |
| Navigation | Nav was Ideas, Research, People, Podcast, Ventures, Writing, Investor Brief, Contact. Now Research, Engineering, Ventures, Ideas, Writing, About, Contact; People and Podcast stay in the footer and mobile menu | Done |
| Engineering | No engineering section existed. `/engineering` now presents five systems from the code, each linked to its files, with a test that fails if a linked file is removed | Done |
| Case studies | A reusable 11-section template now renders at `/projects/[slug]/case-study`, each section labelled completed, ongoing or proposed. All six product ventures are done; Signet (formerly SentinIQ) is written from its private repository with no code links | Done |
| Publishing | MDX now supports LaTeX maths, highlighted code and tables, all rendered at build time | Done |
| Theme | Dark only; the brief asks for light as well. Every colour is a hard-coded dark token, so this is a full styling pass | Later, founder decision |
| Profiles | No Google Scholar, ORCID, arXiv or YouTube links exist. They are not added until real accounts are confirmed | Blocked on founder |
| Publications | No preprints or papers exist yet; the research report in the repository is the closest thing. A Publications page would list only that until a preprint is posted | Blocked on founder |

## Roadmap

Prioritised by visibility, credibility, commercial value, complexity and time.

1. **Identity and research evidence** (done): positioning, flagship findings from the repository, SEO fixes, GitHub profile.
2. **Engineering section and navigation** (done): `/engineering` with the AI runtime, discovery pipeline, knowledge graph, Ask ThinkJackson and the RL experiment framework; an engineering section on the homepage; new primary navigation.
3. **Case-study template** (all six product ventures done; private repositories are supported with no code links): `data/case-studies.ts` and `/projects/[slug]/case-study`. Add other ventures by adding an entry checked against their repository.
4. **Project index with filters** (done): `/projects` lists research, engineering and products from the same data as their own pages, filterable by type and stage, with shareable filter links. Experiments are covered by the research entry rather than listed one by one.
5. **Publishing engine** (done): maths (KaTeX), code highlighting (Shiki) and tables in MDX, documented in `docs/content-publishing-guide.md`. A 90-day calendar is in the Content playbook.
6. **About page** (done): rebuilt around the positioning, with research, engineering and venture evidence, working principles, verified background only, six contact routes and ProfilePage structured data. An internal note that had been showing publicly on /about and the homepage was removed.
7. **Light theme** (done): colours are CSS variables with dark and light values; the site follows the system setting until a visitor uses the header toggle, and a saved choice applies before first paint. Code blocks carry both Shiki themes, and the map canvas repaints from the theme's variables.

## Rules kept in this pass

- Every research result on the site is taken from the repository README or report, with the source commit shown on the page.
- No accounts, publications, credentials or traction were added that the repository does not show.
- Existing pages and routes were kept; the flagship page was extended, not replaced.
