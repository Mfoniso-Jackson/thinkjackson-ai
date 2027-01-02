import { getCaseStudy } from "@/data/case-studies";
import { engineeringStatusLabel, engineeringSystems } from "@/data/engineering";
import { flagshipResearch } from "@/data/site";
import { publicVentures } from "@/data/ventures";
import type { VentureStage } from "@/lib/venture-types";
import type { ProjectIndexItem, ProjectPhase } from "@/lib/project-index-types";

/**
 * One list of everything on the site that counts as a project, built from
 * the same data the research, engineering and venture pages use, so the
 * index can never disagree with them. Plain, serialisable objects only:
 * the list is passed to a client component for filtering.
 */

const phaseForStage: Record<VentureStage, ProjectPhase> = {
  research: "research",
  prototype: "in-development",
  mvp: "in-development",
  "pilot-ready": "in-development",
  paused: "in-development",
  live: "in-production",
  revenue: "in-production"
};

export function buildProjectIndex(): ProjectIndexItem[] {
  const researchVenture = publicVentures.find((venture) => venture.stage === "research");

  const research: ProjectIndexItem = {
    id: `research-${flagshipResearch.slug}`,
    type: "research",
    phase: "research",
    title: flagshipResearch.title,
    category: "Reinforcement learning research",
    summary: flagshipResearch.summary,
    statusLabel: "Ongoing, with pre-registered results",
    href: `/research/${flagshipResearch.slug}`,
    repositoryUrl: flagshipResearch.evidence.repositoryUrl,
    flagship: true
  };

  const engineering = engineeringSystems.map<ProjectIndexItem>((system) => ({
    id: `engineering-${system.slug}`,
    type: "engineering",
    phase: system.status === "in-production" ? "in-production" : "research",
    title: system.name,
    category: system.stack.slice(0, 2).join(" · "),
    summary: system.summary,
    statusLabel: engineeringStatusLabel[system.status],
    href: `/engineering#${system.slug}`,
    repositoryUrl: system.repositoryUrl,
    flagship: false
  }));

  // The research-stage venture is the flagship research programme above,
  // so it is not listed a second time as a product.
  const products = publicVentures
    .filter((venture) => venture.slug !== researchVenture?.slug)
    .map<ProjectIndexItem>((venture) => ({
      id: `product-${venture.slug}`,
      type: "product",
      phase: phaseForStage[venture.stage],
      title: venture.name,
      category: venture.category,
      summary: venture.tagline,
      statusLabel: venture.statusLabel,
      href: `/projects/${venture.slug}`,
      repositoryUrl: venture.repositoryUrl,
      caseStudyHref: getCaseStudy(venture.slug) ? `/projects/${venture.slug}/case-study` : undefined,
      flagship: Boolean(venture.flagship)
    }));

  return [research, ...engineering, ...products];
}
