/**
 * Project case studies, rendered at /projects/[slug]/case-study.
 *
 * Each case study follows the same eleven sections. Every section carries a
 * status so completed work, ongoing work and proposals are never blurred:
 *   - "completed": built and checkable in the linked repository
 *   - "ongoing": partly built, or being worked on now
 *   - "proposed": planned, not yet built
 *
 * Write only what the project's repository shows. Record the commit the case
 * study was checked against, and update it when the content is refreshed.
 *
 * A private repository has no repositoryUrl and no code links: describe what
 * the product does and guarantees, not its internals.
 */

export type CaseStudyStatus = "completed" | "ongoing" | "proposed";

export type CaseStudySection = {
  status: CaseStudyStatus;
  paragraphs?: readonly string[];
  points?: readonly string[];
};

export type CaseStudyLink = { label: string; href: string; note?: string };

export type CaseStudy = {
  ventureSlug: string;
  title: string;
  summary: string;
  /** repositoryUrl is omitted when the code is private. */
  source: { repositoryUrl?: string; commit: string; date: string };
  overview: CaseStudySection;
  problem: CaseStudySection;
  hypothesis: CaseStudySection;
  architecture: CaseStudySection & { flow: readonly string[] };
  implementation: CaseStudySection;
  experiments: CaseStudySection;
  results: CaseStudySection;
  lessons: CaseStudySection;
  repository: CaseStudySection & { links: readonly CaseStudyLink[] };
  demonstration: CaseStudySection & { links: readonly CaseStudyLink[] };
  roadmap: CaseStudySection;
};

export const caseStudySectionOrder = [
  ["overview", "Overview"],
  ["problem", "Problem"],
  ["hypothesis", "Hypothesis"],
  ["architecture", "Architecture"],
  ["implementation", "Technical implementation"],
  ["experiments", "Experiments and benchmarks"],
  ["results", "Results"],
  ["lessons", "Lessons learned"],
  ["repository", "Repository"],
  ["demonstration", "Demonstration"],
  ["roadmap", "Future roadmap"]
] as const;

export const caseStudyStatusLabel: Record<CaseStudyStatus, string> = {
  completed: "Completed",
  ongoing: "Ongoing",
  proposed: "Proposed"
};

const omniRepo = "https://github.com/Mfoniso-Jackson/omniquantai-coralos";
const omniCommit = "c38bb89e789a251d8db433c8b3c30f04060b1aa7";
const omniFile = (path: string) => `${omniRepo}/blob/${omniCommit}/${path}`;

const massRepo = "https://github.com/Mfoniso-Jackson/massifx";
const massCommit = "169b949217a7354d50811b7edef17976d032236a";
const massFile = (path: string) => `${massRepo}/blob/${massCommit}/${path}`;

const gratiRepo = "https://github.com/Mfoniso-Jackson/Gratifi";
const gratiCommit = "ad411eebb32d71425b9d2436ab978a61546dae0d";
const gratiFile = (path: string) => `${gratiRepo}/blob/${gratiCommit}/${path}`;

const domusRepo = "https://github.com/Mfoniso-Jackson/domusgraph";
const domusCommit = "bc0c8a020cd2a3331d5e6bb40b4ceb366c7d13ea";
const domusFile = (path: string) => `${domusRepo}/blob/${domusCommit}/${path}`;

const lgRepo = "https://github.com/Mfoniso-Jackson/liquidationguard";
const lgCommit = "5ad622197354635f1617cce5ee51cd0261e5fddf";
const lgFile = (path: string) => `${lgRepo}/blob/${lgCommit}/${path}`;

export const caseStudies: readonly CaseStudy[] = [
  {
    ventureSlug: "sentiniq",
    title: "SentinIQ, now Signet: police-ready incident reports for retail security, with a person confirming every word",
    summary:
      "A mobile and web app that takes a security officer from incident to a neutral, police-ready report in minutes. AI drafts from the officer's own answers; nothing reaches the police or a client until a person has confirmed it.",
    source: { commit: "51076b6b349522aa8f7abf41629431c87b8b89de", date: "2026-12-14" },
    overview: {
      status: "completed",
      paragraphs: [
        "SentinIQ was renamed Signet in November 2026. It is incident reporting for UK retail security: an officer records what happened through a guided interview, adds stolen items, suspect descriptions and evidence notes, and gets a neutral report ready for the police, exported as a PDF.",
        "It is sold mainly through security companies, who also get per-site reports showing each client the work done on their site. The code is private, so this case study describes what the product does and guarantees rather than linking to it."
      ]
    },
    problem: {
      status: "completed",
      paragraphs: [
        "After a shop theft or an abusive customer, officers and store managers spend a long time writing reports, often hours later, when memory has faded. Reports vary in quality, police forms ask for information nobody gathered, and many incidents are never reported at all.",
        "Security companies, meanwhile, struggle to prove to each client what their officers actually did."
      ]
    },
    hypothesis: {
      status: "ongoing",
      paragraphs: [
        "If an officer can finish a complete, police-ready report in under 15 minutes, more incidents get reported and security companies will pay for the proof of work it gives their clients.",
        "The first phase has three pass marks: pilots converting to paying customers above 60%, a typical report taking under 15 minutes, and one security company partner with more than ten sites. None has been measured yet."
      ]
    },
    architecture: {
      status: "completed",
      flow: ["Guided interview", "Structured incident", "AI draft", "Person reviews and approves", "PDF and police form", "Officer confirms submission"],
      points: [
        "A Flutter app for phones and the web, on Firebase for sign-in, data, evidence storage and notifications.",
        "AI is used only to extract structure from the officer's answers and to draft a narrative. The AI key stays on the server and incident content is never logged.",
        "Every police-report answer carries its own review state, and the report moves through draft, needs information, ready for review, approved and submitted.",
        "Countries are configuration, not code: currency, emergency numbers, police reporting links and data region come from one market definition, so a new country is an entry rather than edits across screens."
      ]
    },
    implementation: {
      status: "completed",
      points: [
        "A person approves every report. A user cannot approve a draft they are not entitled to, or record someone else's submission as their own, even with a modified app: the server rules check it.",
        "Unknown is never dressed up as fact. A field nobody filled in says so, instead of a plausible sentence like \"no witness details\" that reads as confirmed.",
        "Opening the police website is never treated as submitting. A report counts as submitted only when the officer confirms it, and the police reference number is only ever exactly what they typed.",
        "Automatically filling in police forms was assessed and deliberately not built: it would mean automating a shared national police platform whose structure the app does not control, and silent mis-filling is a dangerous failure for a legal document.",
        "The product does not include facial recognition, AI vision, CCTV analysis or anything that tracks officers or identifies shoppers."
      ]
    },
    experiments: {
      status: "ongoing",
      paragraphs: [
        "The server functions have 69 tests, and all 69 pass. The app has a further 44 test files and server-rule tests that need the Flutter toolchain and a database emulator; those were not run for this case study.",
        "The repository defines how pilots will be measured, including report time, drop-off and audit coverage, each with a stated method and denominator, and says plainly that no figure may be filled in before a pilot measures it. There are no pilot results yet."
      ]
    },
    results: {
      status: "completed",
      points: [
        "A working demo: guided interview, AI-drafted neutral report, PDF export, police report preparation and an admin dashboard, with 15 realistic seeded incidents.",
        "An approval and submission trail that holds up even against a tampered app.",
        "Multi-site features for security companies, such as per-site client reports and partner branding.",
        "A design that can move to another country by configuration."
      ]
    },
    lessons: {
      status: "completed",
      points: [
        "A report that fills gaps with plausible sentences is worse than one that admits what is missing. Distinguishing \"not recorded\" from \"confirmed none\" changed the data model.",
        "Treating a link click as a submission would have produced false records; only an explicit human confirmation counts.",
        "Deciding not to build something, here automated police form filling, can be the most important engineering decision.",
        "Selling through security companies rather than single stores shaped the product towards multi-site, multi-client features."
      ]
    },
    repository: {
      status: "completed",
      paragraphs: [
        "The repository is private. It is available to investors, pilot partners and technical collaborators on request, through the contact form."
      ],
      links: []
    },
    demonstration: {
      status: "ongoing",
      paragraphs: [
        "There is no public demo. A guided demo with seeded incidents and demo accounts for an officer, a store manager and an admin is available on request."
      ],
      links: [
        { label: "Request a demo", href: "/contact?intent=pilot-partner&sourcePage=/projects/sentiniq/case-study&campaign=sentiniq-demo", note: "For security companies and retailers interested in a pilot." }
      ]
    },
    roadmap: {
      status: "proposed",
      points: [
        "Run pilots with security companies and measure them against the three pass marks above.",
        "Fix what pilots show before adding features.",
        "Next product step after pilots: a daily occurrence book, so routine patrols and shifts are recorded as well as incidents.",
        "Later: Ireland, then other markets, through the market configuration."
      ]
    }
  },
  {
    ventureSlug: "gratifi",
    title: "GratiFi: tips and thank-you notes for service staff, with a private record anyone can verify",
    summary:
      "Customers tip and thank the person who served them by QR code or NFC tap, with no app. Payments run through Stripe to the venue, and each thank-you gets a permanent, privacy-preserving proof on a public blockchain.",
    source: { repositoryUrl: gratiRepo, commit: gratiCommit, date: "2026-12-05" },
    overview: {
      status: "completed",
      paragraphs: [
        "GratiFi lets a customer scan a QR code or tap an NFC badge, pick the staff member who served them, leave a tip and a short note, and pay by card. The venue receives the money through Stripe and passes tips to staff through payroll.",
        "Every thank-you is also recorded as a hash on the Base blockchain, so a worker can later prove the recognition happened without anyone being able to read who sent it or what it said."
      ]
    },
    problem: {
      status: "completed",
      paragraphs: [
        "Cashless payment has made it harder to tip the specific person who helped you, and praise for frontline staff rarely outlives the shift. Workers have no portable, credible record of the recognition they earn.",
        "Putting that record on a blockchain naively would be worse: short notes can be guessed from their hashes, and public IDs would let anyone link a worker's history."
      ]
    },
    hypothesis: {
      status: "ongoing",
      paragraphs: [
        "If tipping and thanking a named person takes seconds and needs no app, customers will do it, staff will read their notes, and venue owners will pay for it because it helps them keep staff.",
        "The repository sets the pass marks for the first pilot: over 30% of scans becoming tips, over half of tips carrying a note, over 60% of staff reading their tips weekly, and two of three owners willing to pay after 30 days. None has been measured yet."
      ]
    },
    architecture: {
      status: "completed",
      flow: ["QR or NFC tap", "Tip and note", "Stripe to venue", "Stored in Supabase", "Hourly Merkle root on Base", "Bitcoin timestamp backup"],
      points: [
        "A Next.js app on Supabase handles customers, staff, managers and admins, with row-level security on venues, workers and recognition events.",
        "Stripe Connect takes each payment on the venue's behalf and pays it into the venue's own account; customers can choose to cover the card fee.",
        "Once an hour, all new thank-yous are combined into one Merkle root and written to a Solidity contract on Base, with an OpenTimestamps backup on Bitcoin. Any single record can be proved against its batch.",
        "If the blockchain write fails, the payment and recognition still stand; the record is marked for retry and admins can resend it."
      ]
    },
    implementation: {
      status: "completed",
      points: [
        "Privacy by construction: every thank-you gets its own random 32-byte salt, mixed into the hashes of the message, venue and worker. Salts live in a server-only table that even signed-in staff and owners cannot read, so on-chain hashes cannot be guessed or linked.",
        "Nothing personal goes on-chain: no names, emails, card details, messages, or raw venue and worker IDs.",
        "Operations are built in: payroll export, refunds and disputes handled from Stripe webhooks, data-subject requests, venue subscriptions, sponsor invoicing, and a pilot-end report for each venue.",
        "Signing keys for the blockchain operator and the database service role stay on the server and never reach the browser."
      ]
    },
    experiments: {
      status: "ongoing",
      paragraphs: [
        "The repository has 125 unit tests across 22 files, covering hashing, Merkle proofs, batch anchoring, card fees, payroll, refunds and disputes, Stripe webhooks, sign-up, access control and data requests. All 125 pass. There are also five end-to-end browser test suites, which were not run for this case study.",
        "There is no pilot data yet. The strategy document puts the product under a feature freeze until the pilot has 30 days of data, with pilot venues planned to be live by 1 February 2027 and a decision due on 3 March 2027."
      ]
    },
    results: {
      status: "completed",
      points: [
        "A full tipping and recognition flow, from tap to payout, working in Stripe test mode.",
        "A privacy-preserving verification scheme that survives the obvious attacks: guessing short notes and linking a worker's records.",
        "The admin tooling a real venue needs on day one: payroll, refunds, disputes and data requests, not just the happy path.",
        "A written pilot playbook and launch checklist, with measurable pass marks for the pilot."
      ]
    },
    lessons: {
      status: "completed",
      points: [
        "Hashing alone is not privacy. Without a per-record salt, a note like \"Thanks!\" is trivially recoverable from its hash.",
        "Batching an hour of records into one Merkle root makes the blockchain cost negligible while keeping every record individually provable.",
        "The unglamorous parts, such as refunds, disputes, payroll and data requests, are what decide whether a venue can actually run it.",
        "Freezing features until the pilot reports keeps the work on the question that matters: will owners pay?"
      ]
    },
    repository: {
      status: "completed",
      paragraphs: ["The code is public. These files are the clearest entry points, linked at the commit this case study was checked against."],
      links: [
        { label: "Repository", href: gratiRepo },
        { label: "Recognition contract", href: gratiFile("platform/contracts/GratiFiProtocol.sol") },
        { label: "Hashing and salts", href: gratiFile("docs/protocol/hashing-standard.md") },
        { label: "Privacy and governance", href: gratiFile("docs/protocol/privacy-and-governance.md") },
        { label: "Architecture", href: gratiFile("platform/docs/architecture.md") },
        { label: "Strategy and stages", href: gratiFile("docs/strategy/README.md") }
      ]
    },
    demonstration: {
      status: "ongoing",
      paragraphs: ["There is no public deployment yet. The platform runs locally with demo data, as described in the setup guide; the pilot guide describes how a venue is set up."],
      links: [
        { label: "Setup guide", href: gratiFile("platform/docs/setup.md"), note: "Run the platform locally with demo data." },
        { label: "Pilot setup guide", href: gratiFile("platform/docs/pilot-setup-guide.md"), note: "How a pilot venue is onboarded." }
      ]
    },
    roadmap: {
      status: "proposed",
      points: [
        "Run a three-venue UK pilot and measure it against the four pass marks above.",
        "If owners pay, grow to 50 paying UK venues, then 500 with a till or rota software partner.",
        "Worker accounts that carry a person's tips and recognition between venues.",
        "Later stages in the strategy, such as a US city, hiring and worker money tools, depend on each earlier stage's gate being met."
      ]
    }
  },
  {
    ventureSlug: "domusgraph-homegraph",
    title: "DomusGraph: a structured, moderated record of how rented homes are actually run",
    summary:
      "Tenants review properties and report repairs, landlords and managers claim their listings, and every contribution becomes a structured, moderated event in a housing graph, instead of free-text complaints.",
    source: { repositoryUrl: domusRepo, commit: domusCommit, date: "2026-09-29" },
    overview: {
      status: "completed",
      paragraphs: [
        "DomusGraph is a housing transparency platform: property search, tenant reviews, maintenance issue reporting, landlord and property manager claims, contributor dashboards, and an admin research dashboard.",
        "It is built around one measure, Verified Housing Events: every screen exists to collect a structured, checkable fact about a property or to earn the next one."
      ]
    },
    problem: {
      status: "completed",
      paragraphs: [
        "Renters choose homes with almost no reliable information about how a property is maintained, how quickly repairs happen, or how landlords treat deposits. What exists is scattered free text that is hard to trust or compare.",
        "Landlords and managers who run properties well have no credible way to show it."
      ]
    },
    hypothesis: {
      status: "ongoing",
      paragraphs: [
        "If contributions are structured (ratings across maintenance, communication, condition, deposit fairness and safety; repair type, severity, response time and outcome) and moderated before publication, the resulting graph becomes trustworthy enough for renters to rely on and for managers to want to be part of.",
        "Whether enough tenants contribute for that to happen in one area has not yet been tested."
      ]
    },
    architecture: {
      status: "completed",
      flow: ["Property identity", "Review, repair or claim", "Moderation queue", "Verified housing event", "Property profile", "Research exports"],
      points: [
        "A Next.js app with Server Components for data-heavy views and Server Actions for submissions, on Supabase Postgres with row-level security.",
        "Every review, repair report, claim, manager sign-up, feedback answer and referral can create a row in one unified housing events table.",
        "Reviews, repairs, claims and photos start as pending; an admin approves or rejects them, which sets their verification level and marks the linked event verified. Public visitors only ever see approved records.",
        "City, postcode and neighbourhood pages are generated for search engines."
      ]
    },
    implementation: {
      status: "completed",
      points: [
        "Property records are seeded from the government's Energy Performance Certificate register, so search is useful before the first user arrives. The seed script only ever creates addresses, never reviews or repairs, because fabricating those would break the platform's own terms.",
        "HM Land Registry price-paid data (open licence, no key) and EPC bands enrich property pages.",
        "Sign-in by magic link and per-IP rate limits protect every public write.",
        "A completeness score shows which facts a property profile is missing, and the code deliberately does not show a contribution moving the score until it has been approved."
      ]
    },
    experiments: {
      status: "ongoing",
      paragraphs: [
        "The repository has 37 unit tests across five files, covering postcode handling, EPC parsing, rate limiting, input validation and property seeding. All 37 pass.",
        "There is no usage data yet: the measure of success, Verified Housing Events per property and per area, needs real contributors."
      ]
    },
    results: {
      status: "completed",
      points: [
        "A working contribution loop: search, review or report, moderation, then publication as a verified event.",
        "Structured data from the first contribution, designed so that patterns can be analysed across properties rather than read one complaint at a time.",
        "Real property identities from public registers, without inventing any tenant content.",
        "Admin CSV exports of properties, reviews, repairs, claims and manager responses for research."
      ]
    },
    lessons: {
      status: "completed",
      points: [
        "Seeding real addresses solves the empty-search problem without faking the content that gives the platform its value.",
        "Moderation before publication costs speed but is what makes a review platform credible to both sides.",
        "Choosing a single measure, verified events, kept every screen pointed at collecting checkable facts.",
        "Not showing a score change until approval is a small detail that keeps the product honest with its own contributors."
      ]
    },
    repository: {
      status: "completed",
      paragraphs: ["The code is public. These files are the clearest entry points, linked at the commit this case study was checked against."],
      links: [
        { label: "Repository", href: domusRepo },
        { label: "Housing event model", href: domusFile("supabase/migrations/20260708143000_growth_engine.sql") },
        { label: "Completeness and trust", href: domusFile("lib/growth.ts") },
        { label: "EPC register integration", href: domusFile("lib/epc.ts") },
        { label: "Land Registry integration", href: domusFile("lib/land-registry.ts") },
        { label: "Property seeding", href: domusFile("lib/seed-properties.ts") }
      ]
    },
    demonstration: {
      status: "ongoing",
      paragraphs: ["There is no public deployment yet. The app runs locally against a Supabase project, as described in the README."],
      links: [{ label: "Local setup", href: domusFile("README.md"), note: "Install, configure Supabase, run the migrations and start the app." }]
    },
    roadmap: {
      status: "proposed",
      points: [
        "Next milestone: a verified local contribution loop in one area, with moderation controls, reliable property identity and useful manager workflows.",
        "Address normalisation and property identity backed by the national property reference number (UPRN).",
        "Evidence uploads and graded verification levels.",
        "Licensing and council enforcement data once property identity is solid."
      ]
    }
  },
  {
    ventureSlug: "liquidationguard",
    title: "LiquidationGuard: know your risk before you enter a leveraged trade",
    summary:
      "A pre-trade calculator for futures traders: position size, margin, money at risk, an approximate liquidation price, and a plain-English warning when liquidation would come before your stop loss.",
    source: { repositoryUrl: lgRepo, commit: lgCommit, date: "2026-07-10" },
    overview: {
      status: "completed",
      paragraphs: [
        "LiquidationGuard takes a trader's account balance, entry and stop prices, leverage, direction and chosen risk percentage, and returns the position size, notional value, margin required, money at risk, approximate liquidation price, distances to stop and liquidation, warnings, and a one-line interpretation.",
        "It is a focused prototype: a Next.js front end and a FastAPI service, with a waitlist and feedback form."
      ]
    },
    problem: {
      status: "completed",
      paragraphs: [
        "Leveraged traders often size positions by feel. The most dangerous mistake is a stop loss placed beyond the liquidation price: the exchange closes the position before the stop is ever reached, and the trader loses more than planned.",
        "Exchange interfaces show these numbers separately, if at all, and rarely say plainly that a setup is dangerous."
      ]
    },
    hypothesis: {
      status: "ongoing",
      paragraphs: [
        "If traders see their risk, and a clear warning when liquidation comes before their stop, before they enter, they will size trades more safely and come back to the tool for each trade.",
        "The waitlist and feedback form are there to test demand; no results have been collected."
      ]
    },
    architecture: {
      status: "completed",
      flow: ["Trade inputs", "Validation", "Risk calculation", "Warnings", "Plain-English interpretation"],
      points: [
        "A Next.js calculator calls a FastAPI service, which validates inputs with Pydantic and returns the full result.",
        "PostgreSQL stores waitlist sign-ups and feedback through SQLAlchemy. Docker Compose runs everything locally, and Railway configuration exists for deployment."
      ]
    },
    implementation: {
      status: "completed",
      points: [
        "Position size is the money the trader is willing to lose divided by the distance from entry to stop, so the stop, not the leverage, sets the size.",
        "Inputs are checked before any maths: the stop must be below entry for a long and above it for a short, leverage must be at least 1x, and risk per trade is capped at 10% of the account.",
        "Safety bands: up to 1% of the account at risk is conservative, up to 3% moderate, above that high risk.",
        "Warnings fire when margin exceeds the account balance, when liquidation is closer than the stop, or when leverage is above 20x, and every result says the liquidation price is approximate."
      ]
    },
    experiments: {
      status: "ongoing",
      paragraphs: [
        "The backend has 11 tests covering the risk maths, the API and the database. All 11 pass. A Playwright browser test exists for the calculator; it was not run for this case study.",
        "The liquidation price is a simplified estimate: entry price times one minus (or plus) one over leverage. Real exchanges liquidate earlier because of maintenance margin, fees and funding, so the true liquidation price is closer to entry than the tool shows. It warns that the figure is approximate, but it is not yet a figure to rely on at high leverage."
      ]
    },
    results: {
      status: "completed",
      points: [
        "A working calculator and API that return every pre-trade number a futures trader needs in one place.",
        "A clear, plain-English warning for the most dangerous setup: liquidation before the stop.",
        "Input validation that refuses impossible trades instead of returning misleading numbers."
      ]
    },
    lessons: {
      status: "completed",
      points: [
        "The plain-English line matters more than the numbers: traders act on \"this setup is dangerous\", not on a liquidation distance in percent.",
        "A simplified liquidation formula is fine for a prototype but errs in the unsafe direction, so the next version has to model maintenance margin per exchange.",
        "Refusing bad input, such as a long with its stop above entry, prevents the most confusing results."
      ]
    },
    repository: {
      status: "completed",
      paragraphs: ["The code is public. These files are the clearest entry points, linked at the commit this case study was checked against."],
      links: [
        { label: "Repository", href: lgRepo },
        { label: "Risk calculation", href: lgFile("apps/api/app/services/risk.py") },
        { label: "Input validation", href: lgFile("apps/api/app/schemas.py") },
        { label: "Risk tests", href: lgFile("apps/api/tests/test_risk.py") },
        { label: "Product specification", href: lgFile("docs/product-spec.md") }
      ]
    },
    demonstration: {
      status: "ongoing",
      paragraphs: ["There is no public demo yet. The app runs locally with Docker Compose, as described in the README."],
      links: [{ label: "Local setup", href: lgFile("README.md"), note: "Start the web app and API with Docker Compose." }]
    },
    roadmap: {
      status: "proposed",
      points: [
        "Next milestone: a public demo or a validated risk-calculation artefact.",
        "Model maintenance margin, fees and funding per exchange, so the liquidation estimate matches what exchanges actually do.",
        "Check the calculations against real exchange liquidation prices before presenting them as reliable."
      ]
    }
  },
  {
    ventureSlug: "massifx",
    title: "MassifX: strategy research and paper trading with risk approval kept separate",
    summary:
      "A quant workspace where strategies and agents can only propose trades. An independent risk engine approves or rejects every one, and execution is paper-only by design.",
    source: { repositoryUrl: massRepo, commit: massCommit, date: "2026-07-21" },
    overview: {
      status: "completed",
      paragraphs: [
        "MassifX is a monorepo for crypto strategy research: a Next.js dashboard, a strategy SDK and plugin registry, a regime-detecting agent, an independent risk engine, a backtester, a paper trading simulator and a Postgres audit ledger.",
        "It is an MVP. Real-money execution is intentionally disabled in this version, and the agent, strategies and backtests are research and demonstration tools, not trading advice."
      ]
    },
    problem: {
      status: "completed",
      paragraphs: [
        "Trading tools often go straight from a dashboard or notebook to automation, with no firm boundary between deciding on a trade, approving its risk and executing it. When those steps share code, a bad signal can become a bad order with nothing in between.",
        "MassifX tests whether that boundary can be made structural: strategies and agents propose, a separate engine approves, and nothing executes without approval."
      ]
    },
    hypothesis: {
      status: "ongoing",
      paragraphs: [
        "If decision, risk approval and execution are separate components with a logged hand-off, strategy research can move faster without becoming riskier, because every proposal is checked and recorded the same way whoever wrote the strategy.",
        "The architecture enforces this in code. Whether traders or funds value the discipline enough to adopt or pay for it has not yet been tested."
      ]
    },
    architecture: {
      status: "completed",
      flow: ["Market data", "Regime detection", "Strategy plugin", "Risk engine", "Paper execution", "Audit ledger"],
      points: [
        "A data layer abstracts market data, with a Binance-compatible adapter for public market data and a demo provider.",
        "The agent classifies the market regime, picks a registered strategy plugin and emits a structured, explained decision.",
        "The risk engine evaluates that decision independently and can cap the position size.",
        "Paper trading simulates execution only when risk approves. Decisions, trades and backtest runs are written to Postgres, with an in-memory fallback that is labelled as such.",
        "Since July 2026, backtests, signals, risk checks and paper orders route through OmniQuantAI's private API when it is configured, falling back to the local engine otherwise."
      ]
    },
    implementation: {
      status: "completed",
      points: [
        "Risk rules: at most 1% of the portfolio at risk per trade, a 3% daily drawdown stop, at most four open positions, a volatility ceiling, and a required stop-loss. Any failed rule rejects the trade and records the reason.",
        "The agent is rule-based, not a language model: it calls a regime high-volatility, breakout, trending or mean-reverting from volatility, a 24-candle range and a 24-candle move, then maps the regime to a strategy. Every decision carries a written explanation.",
        "Four built-in strategies (trend following, mean reversion, breakout, volatility regime) are SDK plugins with manifests, parameter schemas and risk disclosures. Third-party strategies use the same contract and cannot execute trades themselves.",
        "The backtester walks forward through candles, asks the strategy for a decision at each step, runs it through the same risk engine, and reports return, maximum drawdown, Sharpe ratio, win rate, trades and the equity curve.",
        "A single client module is the only path to OmniQuantAI, with typed errors so each route can fall back to local logic."
      ]
    },
    experiments: {
      status: "ongoing",
      paragraphs: [
        "There are no performance results, and the case study claims none. The repository has 16 tests across four files, covering strategy decisions, risk rejection, a backtest run, plugin validation and the OmniQuantAI client, and all 16 pass.",
        "The backtester is not yet fit for performance claims. It models no trading fees or slippage, fills at the close of the candle that produced the signal, annualises the Sharpe ratio as if candles were daily whatever their size, and holds daily profit at zero, so the drawdown stop never fires in a backtest. The demo runs it on generated price data, not market history."
      ]
    },
    results: {
      status: "completed",
      points: [
        "A working dashboard with demo sign-in, paper portfolio, agent decisions, backtests and a strategy marketplace with per-portfolio activation.",
        "The decide, approve, execute boundary holds in code: neither strategies nor agents can place a trade.",
        "A Postgres-backed audit ledger records agent decisions, paper trades and backtest runs.",
        "The quant workflow now runs through OmniQuantAI, in line with OmniQuantAI's stated plan for MassifX to be the customer-facing product on that infrastructure."
      ]
    },
    lessons: {
      status: "completed",
      points: [
        "Separating approval from decision is cheap to build early and hard to retrofit. Here it shaped the SDK contract itself.",
        "Calling a rule-based selector an AI agent oversells it. The explanation it writes is useful; the intelligence is in the regime rules, and those are simple.",
        "A backtester that runs is not a backtester that can be trusted. Costs, fill timing and annualisation have to be right before any number leaves the demo.",
        "Moving the engine behind OmniQuantAI's API, with local fallback, let the two products share one quant core without breaking the demo."
      ]
    },
    repository: {
      status: "completed",
      paragraphs: ["The code is public. These files are the clearest entry points, linked at the commit this case study was checked against."],
      links: [
        { label: "Repository", href: massRepo },
        { label: "Risk engine", href: massFile("packages/core/src/risk.ts") },
        { label: "Backtester", href: massFile("packages/core/src/backtest.ts") },
        { label: "Agent and regime detection", href: massFile("packages/agents/src/index.ts") },
        { label: "OmniQuantAI client", href: massFile("apps/web/lib/omniquant_client/index.ts") },
        { label: "Architecture", href: massFile("ARCHITECTURE.md") }
      ]
    },
    demonstration: {
      status: "ongoing",
      paragraphs: [
        "There is no public deployment. The dashboard runs locally with Docker Compose and a seeded demo account, as described in the README."
      ],
      links: [
        { label: "Local setup and demo account", href: massFile("README.md"), note: "Install, migrate, seed and sign in to the demo dashboard." }
      ]
    },
    roadmap: {
      status: "proposed",
      points: [
        "Next milestone: a validated paper-trading workflow with clearer risk controls, more test coverage and demo artefacts.",
        "Make the backtester trustworthy: fees, slippage, next-candle fills, correct annualisation and real historical data.",
        "Persistent user accounts, exchange sandbox integrations, and audit logs for every risk rejection.",
        "A strategy review workflow with signed plugin bundles before third-party strategies are accepted.",
        "Any live execution stays out of scope until explicit environment gates, key management, audit and compliance review are in place."
      ]
    }
  },
  {
    ventureSlug: "omniquantai",
    title: "OmniQuantAI: a market where AI agents buy, verify and pay for financial research",
    summary:
      "A working proof that autonomous agents can request research, bid on it, deliver it, check it and settle payment on-chain, with the trust rules enforced in code.",
    source: { repositoryUrl: omniRepo, commit: omniCommit, date: "2026-07-23" },
    overview: {
      status: "completed",
      paragraphs: [
        "OmniQuantAI is a marketplace for financial intelligence in which every participant is a software agent. A buyer agent posts a research request, specialist seller agents bid, the buyer picks the best-value bid, the winner delivers a structured investment committee memo, a verifier checks it, and escrow on Solana devnet releases payment only if the check passes.",
        "The full market lifecycle works end to end and was published as a public proof run on 16 July 2026. It is a devnet proof and a hackathon-stage MVP, not a live product: there are no user accounts, billing or mainnet settlement yet."
      ]
    },
    problem: {
      status: "completed",
      paragraphs: [
        "Financial research still runs through human-only workflows, separate dashboards and single-model outputs. As agents start to act economically, there is no native way for them to request, price, compete on, verify and pay for research.",
        "The hard part is trust, not generation. An agent that can spend money on another agent's output needs rules about whom it may pay, how much, and what counts as a delivered result, and those rules must hold even if the content it reads is adversarial."
      ]
    },
    hypothesis: {
      status: "ongoing",
      paragraphs: [
        "Financial intelligence produced by agents needs market structure: requests, bids, verification, reputation, settlement and memory. If that structure exists, specialist agents can compete on quality rather than price, and buyers can trust a result without reading every line of it.",
        "The devnet proof shows the structure can work mechanically. Whether buyers value it, and whether agent-generated research is good enough to pay for, is not yet tested with real customers."
      ]
    },
    architecture: {
      status: "completed",
      flow: ["WANT", "BID", "AWARD", "DEPOSITED", "DELIVERED", "VERIFIED", "RELEASED"],
      points: [
        "A React dashboard talks to a marketplace feed and API.",
        "CoralOS coordinates the buyer and seller agents, each running in its own Docker container, over shared message threads.",
        "Four seller agents cover market analysis, news and earnings, macro risk and portfolio risk.",
        "Solana devnet escrow holds the buyer's payment. An optional arbiter mode puts a vault between buyer and escrow so only a configured arbiter key can release or refund.",
        "Markets, memos and workspaces persist to JSONL, with a Supabase read and mirror path where configured. A Redis-backed job queue with retries runs market launches asynchronously."
      ]
    },
    implementation: {
      status: "completed",
      points: [
        "Best-value award: the buyer asks a model to choose on relevance, quality, confidence, domain fit, speed, price and explanation, and is told not to simply pick the cheapest. If that fails, a deterministic score weights quality 20%, relevance and fit 18% each, confidence 16%, speed and explanation 10% each, and price 8%.",
        "Payment rules in code, not the prompt: the buyer may pay only recipients and references that appeared in a real payment challenge, and cumulative spend is capped at the budget. A prompt injection in fetched data cannot change either rule.",
        "Verification before release: ten deterministic checks on the delivered memo, including bull, base and bear cases, risk factors, a confidence score, a not-financial-advice disclaimer, and proof that no trading order was submitted. Escrow releases at 85% or above; otherwise it is held for review.",
        "A real-data provider layer with deterministic fallback, with provenance shown in the memo, so the demo stays reliable when a data source fails.",
        "Organisation workspaces with roles, review status, reviewer notes, export history and membership audit logs."
      ]
    },
    experiments: {
      status: "ongoing",
      paragraphs: [
        "There are no quality benchmarks yet, and the case study does not claim any. What exists is functional evidence: 33 test files across the agents and marketplace, covering bid scoring, escrow guards, settlement and the data providers, plus the ten-check verifier that gates every payment.",
        "Rigorous evaluation of whether agent-generated research is accurate and useful is the main open item. The repository lists it as a requirement before any live capital or customer use."
      ]
    },
    results: {
      status: "completed",
      points: [
        "The complete lifecycle, from request to released payment, runs end to end on Solana devnet.",
        "A public proof run was released on GitHub on 16 July 2026.",
        "A judge-facing demo answers a concrete question: should a fund increase exposure to Nvidia over the next three to six months? The memo is research support, not investment advice.",
        "The market and news content in the demo uses deterministic fallback data for reliability, so the proof demonstrates the market mechanism, not live research quality."
      ]
    },
    lessons: {
      status: "completed",
      points: [
        "Trust rules belong in code. Putting payment limits in a prompt would let any text the agent reads argue its way past them.",
        "The market engine was the easier half. The product shell around it, meaning accounts, billing, analytics and sharing, is what stands between a proof and a customer.",
        "Prototype code outgrew its home: the working product still lives under an examples folder, and one server file owns polling, routes, orchestration, persistence and several APIs. Splitting it is recorded as technical debt.",
        "Deterministic fallbacks made the demo dependable, but they also mean the demo cannot be read as evidence of research quality. Both facts have to be stated together."
      ]
    },
    repository: {
      status: "completed",
      paragraphs: ["The code is public. These files are the clearest entry points, linked at the commit this case study was checked against."],
      links: [
        { label: "Repository", href: omniRepo },
        { label: "Buyer agent: award and verification", href: omniFile("coral-agents/buyer-agent/src/index.ts") },
        { label: "Payment guard", href: omniFile("coral-agents/buyer-agent/src/guard.ts") },
        { label: "Arbiter settlement", href: omniFile("coral-agents/buyer-agent/src/arbiter.ts") },
        { label: "Current state, in the project's own words", href: omniFile("CURRENT_STATE.md") },
        { label: "Architecture", href: omniFile("ARCHITECTURE.md") }
      ]
    },
    demonstration: {
      status: "ongoing",
      paragraphs: [
        "The public site is live. The full market runtime needs a Docker-capable host running CoralOS beside the API, and the repository records it as not yet hosted, so the site falls back to a recorded proof round. The proof release and the demo runbook show the complete lifecycle."
      ],
      links: [
        {
          label: "omniquantai.com",
          href: "https://omniquantai.com",
          note: "The public product site. When the live runtime is unavailable it opens in proof mode, with a recorded devnet market round and Solana Explorer links."
        },
        {
          label: "Public proof run, 16 July 2026",
          href: `${omniRepo}/releases/tag/proof-2026-07-16`
        },
        { label: "Demo runbook", href: omniFile("DEMO.md"), note: "How to run the market locally with devnet wallets." }
      ]
    },
    roadmap: {
      status: "proposed",
      points: [
        "Next milestone: a closed design-partner pilot with stronger live-data adapters, richer verification, persisted reputation and hardened testnet deployment.",
        "Host the live runtime so a visitor can start a market rather than watch a proof.",
        "Build the product shell: sign-up, workspaces, an asset and research-objective picker, and shareable memos.",
        "Evaluate research quality rigorously before any customer relies on it.",
        "Mainnet settlement stays blocked until contract review, settlement caps, key custody, monitoring and a compliance review are done."
      ]
    }
  }
];

export function getCaseStudy(ventureSlug: string) {
  return caseStudies.find((study) => study.ventureSlug === ventureSlug);
}
