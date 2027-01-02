// Primary navigation follows the portfolio's pillars. Everything else
// (People, Podcast, the map's sub-pages) stays reachable from the footer and
// the mobile menu via data/nav-groups.ts. The Investor Brief is the header's
// call-to-action button, so it is not repeated here.
export const navigation = [
  { label: "Research", href: "/research" },
  { label: "Engineering", href: "/engineering" },
  { label: "Ventures", href: "/projects" },
  { label: "Ideas", href: "/ideas" },
  { label: "Writing", href: "/writing" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" }
] as const;

export const socialLinks = [
  {
    kind: "github",
    label: "GitHub",
    href: "https://github.com/Mfoniso-Jackson"
  },
  {
    kind: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/mfoniso-jackson/"
  },
  {
    kind: "x",
    label: "X",
    href: "https://x.com/mrjacksonsays"
  },
  {
    kind: "telegram",
    label: "Telegram",
    href: "https://t.me/mfonisojackson",
    handle: "@mfonisojackson"
  },
  {
    kind: "discord",
    label: "Discord",
    handle: "massif_jackson"
  }
] as const;

export const writingTracks = [
  {
    title: "Agent Behavior and Safety",
    summary:
      "Essays on computational superstition, proxy persistence, non-causal stabilization, and the ways adaptive systems preserve old reward histories.",
    cadence: "Research notes and experimental memos"
  },
  {
    title: "Market Intelligence and Portfolio Systems",
    summary:
      "Writing on autonomous financial agents, portfolio memory, risk cognition, and decision infrastructure for capital under uncertainty.",
    cadence: "Builder essays and system design notes"
  },
  {
    title: "Machine Economies and Coordination",
    summary:
      "Founder notes on agent markets, programmable settlement, contribution graphs, and the social grammar needed for human-machine collaboration.",
    cadence: "Product theses and coordination memos"
  }
] as const;

export const writingQueue = [
  {
    title: "Autonomous Trading Agents Need Risk Memory",
    theme: "Markets",
    note: "Why execution intelligence is incomplete without a durable account of assumptions, constraints, and regime change."
  },
  {
    title: "Risk Memory for Autonomous Trading Agents",
    theme: "Research",
    note: "A design note on how market agents should remember assumptions without becoming trapped by old regimes."
  },
  {
    title: "What an Agent Marketplace for Financial Intelligence Needs to Prove",
    theme: "Machine economies",
    note: "A launch thesis for OmniQuantAI: competition, verification, reputation, and settlement as intelligence infrastructure."
  },
  {
    title: "Portfolio Intelligence as an Operating System for Capital",
    theme: "Portfolio systems",
    note: "A deeper argument for replacing static dashboards with memory-bearing decision systems."
  }
] as const;

export type ResearchFindingStatus = "supported" | "not-supported" | "supported-with-correction" | "no-effect";

const researchRepositoryUrl = "https://github.com/Mfoniso-Jackson/noncausal-stabilization-rl";

export const flagshipResearch = {
  slug: "computational-superstition",
  title: "Non-Causal Stabilization in Reinforcement Learning",
  summary:
    "Do reinforcement learning agents keep relying on a cue that predicted reward but never caused it, after the cue stops working? A pre-registered research programme into computational superstition in adaptive agents.",
  // Every finding below is taken from the public research repository at the
  // commit recorded here. Update the commit and date whenever the findings
  // are refreshed from the repository; never state a result it does not hold.
  evidence: {
    repositoryUrl: researchRepositoryUrl,
    sourceCommit: "cc815006f3e1b2715e179dbd918c3568ab0b1747",
    reportUrl: `${researchRepositoryUrl}/blob/cc815006f3e1b2715e179dbd918c3568ab0b1747/docs/research_report.md`,
    sourceDate: "2026-12-16",
    status: "Ongoing research. Results below are from completed, pre-registered experiments; open items are listed in the repository.",
    researchQuestion:
      "Under function approximation, does an agent's reliance on a predictive-but-non-causal cue persist, beyond what a naive learner shows, after an intervention that invalidates the cue? And does that depend on the agent's representation, the type of intervention, and the structure of the environment?",
    currentFinding:
      "The effect is real and replicated across two structurally different environments and several agent architectures, but it depends on representation rather than being universal. Tabular agents cannot show it at all, a structural property of tabular temporal-difference learning. Linear and neural function-approximation agents do show it, graded by model capacity and by how directly the cue is encoded.",
    findings: [
      {
        id: "H1",
        hypothesis: "Predictive but non-causal cues produce measurable behavioural dependence.",
        status: "supported" as ResearchFindingStatus,
        detail: "Supported under linear function approximation (p < 0.0001, Cohen's d 8 to 24). Absent under tabular representation."
      },
      {
        id: "H2",
        hypothesis: "Cue validity, or uncertainty, changes how strongly the dependence persists.",
        status: "not-supported" as ResearchFindingStatus,
        detail: "No dose-response relationship survived multiple-comparison correction. A graded relationship with model capacity and cue accessibility was found instead (see H4)."
      },
      {
        id: "H3",
        hypothesis: "An active correction (reversing the cue) produces faster adaptation than a passive one (decorrelating it).",
        status: "supported-with-correction" as ResearchFindingStatus,
        detail: "Supported for linear agents (p < 0.001 after correction) and replicated in a second, structurally different environment for linear and neural agents. An extension to three more representations in the original environment did not survive correction, reported as a dated correction."
      },
      {
        id: "H4",
        hypothesis: "Different representations and algorithms show different patterns.",
        status: "supported" as ResearchFindingStatus,
        detail: "Effect size falls monotonically with model capacity (Cohen's d 1.85 to 0.23 across network widths 8 to 128) and with reduced access to the cue. PPO behaves differently for a mechanistic reason: its measured dependence collapses as its policy converges, and after two corrections and a top-up to 30 seeds it shows no persistence effect distinguishable from noise."
      }
    ],
    methods: [
      "Design, metrics and success criteria committed to the repository before each experiment is run.",
      "Naive controls, to separate an agent's own history from how slowly any agent adapts.",
      "A floor control with a cue of zero validity, to rule out the comparison itself creating a gap.",
      "Replication in a second, structurally different environment that requires multi-step navigation.",
      "15 to 30 seeds per condition, with Cohen's d reported beside every p-value.",
      "Holm-Bonferroni correction within each experiment's pre-registered comparison family.",
      "Corrections are added as dated addenda. Earlier results are never edited away."
    ],
    scope:
      "The claim is scoped to the environments tested. It does not establish the same behaviour in large language models or physical agents. What is meant to transfer is the evaluation discipline: pre-registration, controls, replication and stated correction."
  },
  sections: [
    {
      heading: "Core claim",
      paragraphs: [
        "Computational superstition describes behavior that remains stable because it was historically adjacent to reward, not because it remains causally useful. In reinforcement learning, this can emerge when an agent learns to preserve proxy actions, contextual rituals, or feature dependencies that once predicted success.",
        "The concept is useful because it gives language to a subtle failure mode: an agent may adapt enough to look competent while still anchoring parts of its policy to non-causal structure."
      ]
    },
    {
      heading: "Why it matters",
      paragraphs: [
        "Safety work often asks whether an agent is optimizing the wrong objective. This research also asks whether an agent is preserving the wrong history. Proxy persistence can survive reward changes, environment shifts, and partial retraining.",
        "In market agents, recommender systems, robotics, and autonomous workflows, these learned rituals can become hidden sources of brittleness. They may not appear as explicit goals, but they can still steer behavior."
      ]
    },
    {
      heading: "How it is tested",
      paragraphs: [
        "The environments separate a causal feature from a reward-adjacent cue. A hidden state is never observed; a cue correlates with it at a set validity; one action pays off only when the hidden state is present. Mid-training, the cue is either decorrelated or reversed, and everything else stays the same. A second environment embeds the same mechanism in multi-step grid navigation.",
        "The primary measurement is proxy dependence: how much more often the agent takes the rewarded action when the cue is present than when it is absent. Persistence is then compared with a naive agent that never learned the cue, so the result reflects the agent's history rather than how slowly any agent adapts."
      ]
    },
    {
      heading: "Product relevance",
      paragraphs: [
        "This research directly informs agent architecture. Systems that operate in markets, workflows, or social environments need mechanisms for memory, causal review, and policy correction.",
        "A useful agent should not only learn what worked. It should learn how to doubt the reasons it thinks something worked."
      ]
    }
  ],
  questions: [
    "When does a learned proxy become behaviorally sticky after reward conditions change?",
    "Can persistence be measured independently from general performance decay?",
    "Which interventions help agents abandon non-causal rituals without destroying useful memory?",
    "How does computational superstition appear in financial agents that confuse regime-specific artifacts with signal?"
  ]
} as const;

export const launchPost = {
  title: "Introducing ThinkJackson",
  linkedin:
    "I launched ThinkJackson as a home for the work I am doing at the intersection of AI systems, markets, autonomous agents, safety, Web3 coordination, and portfolio intelligence.\n\nThe site is not meant to be a static portfolio. It is a research and builder platform: a place to develop ideas like computational superstition in reinforcement learning, portfolio intelligence as memory-bearing infrastructure, and coordination systems for machine economies.\n\nMy operating thesis is simple: the next important AI systems will not just be more capable. They will need to reason under uncertainty, remember risk, understand incentives, and help humans coordinate around complex economic decisions.\n\nIf you are building in financial engineering, agent architecture, AI safety, market intelligence, or coordination infrastructure, I would be glad to compare notes.\n\nhttps://thinkjackson.com",
  short:
    "Launched ThinkJackson: my research and builder platform for AI systems, markets, agents, and human coordination.\n\nWriting soon on computational superstition in RL, portfolio intelligence, autonomous trading agents, and machine economies.\n\nhttps://thinkjackson.com"
} as const;

export const focusItems = [
  "Formalizing computational superstition as a failure mode for adaptive agents.",
  "Designing autonomous market systems with durable risk memory.",
  "Turning research claims into product surfaces that operators can trust.",
  "Building coordination infrastructure for agent-mediated economic networks."
] as const;

export const nowItems = [
  {
    title: "Building OmniQuantAI as a Financial Intelligence Network",
    detail:
      "Developing the architecture for an agent marketplace where specialist financial agents compete to produce research, risk views, and portfolio intelligence."
  },
  {
    title: "Formalizing computational superstition in reinforcement learning",
    detail:
      "Turning the proxy-persistence idea into a research track with clear experiments, vocabulary, and implications for autonomous agent safety."
  },
  {
    title: "Exploring agentic markets and programmable settlement",
    detail:
      "Studying how autonomous agents can request, evaluate, purchase, and settle intelligence through machine-native financial rails."
  },
  {
    title: "Selective consulting",
    detail:
      "Open to focused work with founders, funds, and technical teams building AI systems where markets, agents, and coordination matter."
  }
] as const;

export const ownerTasks = [
  "Confirm Cloudflare Email Routing is receiving mail for hello@thinkjackson.com.",
  "Decide whether /launch should stay public, become private, or turn into a polished public launch note.",
  "Collect live screenshots, diagrams, notebooks, and demo artifacts for MassifX, GratiFi, DomusGraph, and OmniQuantAI.",
  "Write two more flagship essays before adding newsletter or waitlist capture.",
  "Add one research artifact page for the Computational Superstition RL experimental design."
] as const;

export const consultingOffers = [
  "AI strategy for market-facing products and technical teams",
  "Financial engineering systems, portfolio tooling, and quant research workflows",
  "Agent architecture for autonomous research, execution, and operations",
  "Web3 product strategy for coordination, incentives, and machine economies",
  "Research-to-product execution for founders building from technical insight"
] as const;
