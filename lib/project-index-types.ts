// Types and labels shared by the project index builder and its client
// component. Kept separate so the client bundle does not import site data.

export type ProjectType = "research" | "engineering" | "product";
export type ProjectPhase = "research" | "in-development" | "in-production";

export type ProjectIndexItem = {
  id: string;
  type: ProjectType;
  phase: ProjectPhase;
  title: string;
  category: string;
  summary: string;
  statusLabel: string;
  href: string;
  repositoryUrl?: string;
  caseStudyHref?: string;
  flagship: boolean;
};

export const projectTypeLabel: Record<ProjectType, string> = {
  research: "Research",
  engineering: "Engineering",
  product: "Products"
};

export const projectPhaseLabel: Record<ProjectPhase, string> = {
  research: "Research",
  "in-development": "In development",
  "in-production": "In production"
};
