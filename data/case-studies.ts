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

export const caseStudies: readonly CaseStudy[] = [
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
