/**
 * Engineering work presented on /engineering. Every statement here describes
 * code that exists in a public repository today; `files` points at it so a
 * reader can check. Status is one of:
 *   - "in-production": running on thinkjackson.com now
 *   - "research-code": working code used to produce published research
 * Do not add systems, benchmarks or usage numbers the code does not show.
 */

export type EngineeringStatus = "in-production" | "research-code";

export type EngineeringSystem = {
  slug: string;
  name: string;
  status: EngineeringStatus;
  summary: string;
  problem: string;
  architecture: readonly string[];
  decisions: readonly { decision: string; why: string }[];
  stack: readonly string[];
  repositoryUrl: string;
  files: readonly string[];
  related?: { label: string; href: string };
};

const siteRepo = "https://github.com/Mfoniso-Jackson/thinkjackson-ai";
const researchRepo = "https://github.com/Mfoniso-Jackson/noncausal-stabilization-rl";

export const engineeringStatusLabel: Record<EngineeringStatus, string> = {
  "in-production": "In production",
  "research-code": "Research code"
};

export const engineeringSystems: readonly EngineeringSystem[] = [
  {
    slug: "ai-runtime",
    name: "AI Runtime",
    status: "in-production",
    summary:
      "One entry point for every AI call on the site. Callers name a task, not a provider; the runtime picks a model, enforces cost limits, fails over, and logs every attempt.",
    problem:
      "Each agent originally called a single provider directly. One provider outage or price change could stop the whole product, and cost was controlled only by convention.",
    architecture: [
      "Callers use generate({ task, systemPrompt, input, jsonSchema, agentName }, parse) and never name a provider.",
      "A model registry lists each model, its provider, priority and whether it is on a free tier.",
      "The router keeps only models that are enabled, allowed by the current mode and actually configured, and always tries free models before paid ones.",
      "Five provider adapters sit behind one interface: Gemini, Cloudflare Workers AI, OpenRouter, Grok and OpenAI.",
      "A fallback loop tries each candidate in order and writes a log row for every attempt, not only the winner.",
      "A cost guard checks a daily request ceiling (default 200) and, when paid models are allowed, a daily budget (default $5) before any call is made."
    ],
    decisions: [
      {
        decision: "Free-only is the default mode, enforced in one function.",
        why: "A new provider adapter or a reordered registry cannot accidentally route to a paid model."
      },
      {
        decision: "Daily totals are read from the agent log, not a separate counter table.",
        why: "Correct and simple at current traffic; one less thing to keep in sync."
      },
      {
        decision: "Only three task types exist: structured-agent, mission and concierge.",
        why: "Categories are added when a real feature needs one, not in advance."
      }
    ],
    stack: ["TypeScript", "Next.js server modules", "Supabase (agent_logs)", "zod"],
    repositoryUrl: siteRepo,
    files: ["lib/ai/runtime.ts", "lib/ai/router.ts", "lib/ai/fallback.ts", "lib/ai/cost-guard.ts", "lib/ai/model-registry.ts", "lib/ai/providers/"]
  },
  {
    slug: "discovery-pipeline",
    name: "Autonomous research discovery pipeline",
    status: "in-production",
    summary:
      "A three-agent pipeline that finds sources, assesses them and proposes additions to the knowledge graph. Nothing is published without human approval.",
    problem:
      "Keeping a research map current by hand does not scale, but letting agents publish on their own would fill it with low-quality or wrong material.",
    architecture: [
      "Scout reads a source and scores its importance. Sources arrive three ways: pasted by the admin, found by a daily web search, or submitted by a visitor.",
      "Below a minimum importance score, autonomous and submitted candidates are rejected immediately, skipping two more AI calls.",
      "Researcher extracts the claims a source makes and labels each honestly as fact, interpretation, hypothesis, prediction or speculation. It may only propose connections to items that already exist on the map.",
      "Librarian turns that output into a concrete node and relationship proposal and flags possible duplicates.",
      "The result waits as a verified candidate in the admin review queue until a person approves or rejects it.",
      "A daily cron job runs autonomous discovery within a fixed time budget and a cap on new candidates per run."
    ],
    decisions: [
      {
        decision: "Librarian makes no AI call.",
        why: "Formatting a proposal has one correct shape. Deterministic code is simpler, cheaper and more trustworthy than a model for that job."
      },
      {
        decision: "Duplicate detection uses title overlap, not embeddings.",
        why: "It is free, deterministic and easy to show to a human reviewer."
      },
      {
        decision: "JSON-schema length limits are looser than the validation limits.",
        why: "One provider was observed cutting text mid-word to fit the schema exactly. Headroom lets the model finish; validation still enforces the real limit."
      }
    ],
    stack: ["TypeScript", "AI Runtime", "Tavily web search", "Supabase", "Vercel Cron"],
    repositoryUrl: siteRepo,
    files: ["lib/agents/discovery-pipeline.ts", "lib/agents/scout.ts", "lib/agents/researcher.ts", "lib/agents/librarian.ts", "app/api/cron/autonomous-scout/route.ts"],
    related: { label: "See published discoveries", href: "/discoveries" }
  },
  {
    slug: "trans-intelligence-graph",
    name: "Trans-Intelligence knowledge graph",
    status: "in-production",
    summary:
      "The map behind the site: ideas, research, ventures, people and sources linked by typed relationships, in two layers that resolve through one interface.",
    problem:
      "The founder's own thinking should stay versioned and hand-edited, while agent-found material needs a database and review. Both have to appear as one map.",
    architecture: [
      "Layer one is founder-authored and lives in git as typed data files (ideas, ventures, territories), wired together in a registry.",
      "Layer two is agent-populated and lives in Supabase: published nodes, entities, claims and relationships.",
      "A hybrid resolver returns both layers through the same node shape, so every existing page component can show an agent-published node without changes.",
      "The interactive map renders the combined graph in the browser."
    ],
    decisions: [
      {
        decision: "The database layer fails open.",
        why: "If Supabase is not configured or a query fails, pages fall back to the static graph. Agent material is additive, never load-bearing."
      },
      {
        decision: "Entities resolve to one canonical node.",
        why: "A name that reappears across sources attaches to the same record instead of creating duplicates, and every claim stays traceable to its source."
      }
    ],
    stack: ["TypeScript", "Supabase (Postgres, row-level security)", "react-force-graph-2d"],
    repositoryUrl: siteRepo,
    files: ["lib/graph/registry.ts", "lib/graph/hybrid.ts", "lib/graph/resolve.ts", "lib/kg-store.ts", "data/ideas.ts"],
    related: { label: "Explore the map", href: "/map" }
  },
  {
    slug: "ask-thinkjackson",
    name: "Ask ThinkJackson",
    status: "in-production",
    summary:
      "A question-answering interface grounded only in the reviewed knowledge graph, which cites the concepts and claims it used.",
    problem:
      "A general chatbot would answer from anything it had seen. Visitors need answers that come only from reviewed material and show where they came from.",
    architecture: [
      "The question is reduced to keywords and matched against published nodes, entities and claims.",
      "The top 10 concepts and 12 claims become a fixed context.",
      "The model is told to answer only from that context and to cite which items it used.",
      "The call goes through the AI Runtime, with the same failover and logging as the agents."
    ],
    decisions: [
      {
        decision: "Retrieval is keyword matching, not embeddings.",
        why: "At the graph's current size it works and stays transparent. Embeddings are the planned next step as the graph grows."
      },
      {
        decision: "It moved from a single provider to the shared runtime.",
        why: "Depending on one provider was a single point of failure, the problem the runtime exists to remove."
      }
    ],
    stack: ["TypeScript", "AI Runtime", "Supabase"],
    repositoryUrl: siteRepo,
    files: ["lib/agents/concierge.ts", "app/ask/"],
    related: { label: "Ask a question", href: "/ask" }
  },
  {
    slug: "rl-experiment-framework",
    name: "Pre-registered RL experiment framework",
    status: "research-code",
    summary:
      "The environments, agents and metrics behind the non-causal stabilization research, built so each experiment can be rerun and checked.",
    problem:
      "Claims about agent behaviour are easy to overstate. The framework has to separate a real effect from artefacts of the method, the metric or small samples.",
    architecture: [
      "Two environments share one causal mechanism: a fixed-horizon task with a hidden state and a cue of set validity, and the same mechanism inside multi-step grid navigation.",
      "Agents: tabular SARSA(λ), a dependency-free linear DQN with replay and a target network, small neural networks, and an actor-critic PPO with GAE and a clipped objective.",
      "Shared, unit-tested metrics, led by proxy dependence: how much the cue shifts the chance of taking the rewarded action.",
      "One standalone script per experiment writes its own results and report, with design and success criteria committed before it runs.",
      "A cross-experiment analysis applies Holm-Bonferroni correction within each pre-registered family."
    ],
    decisions: [
      {
        decision: "No shared config-driven experiment runner.",
        why: "Each experiment's design and criteria are specific enough that a generic runner would hide what it tests."
      },
      {
        decision: "Corrections are dated additions, never edits.",
        why: "A result overturned by later checks stays visible with the correction, so the record can be audited."
      },
      {
        decision: "The PPO agent was rebuilt as a real implementation with a learnability test.",
        why: "An earlier stub returned random actions and never learned."
      }
    ],
    stack: ["Python", "NumPy", "SciPy", "PyTorch", "pytest"],
    repositoryUrl: researchRepo,
    files: ["env/cue_validity_env.py", "env/cue_validity_grid_env.py", "agents/dqn_agent.py", "agents/ppo_agent.py", "metrics/cue_validity.py", "analysis/multiple_comparison_correction.py"],
    related: { label: "Read the research", href: "/research/computational-superstition" }
  }
];
