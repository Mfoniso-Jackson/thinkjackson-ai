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
  source: { repositoryUrl: string; commit: string; date: string };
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

export const caseStudies: readonly CaseStudy[] = [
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
