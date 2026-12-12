import { scoreWeights } from "@/data/sales-config";
import type { LeadIntent, QualificationBand, SalesLeadInput } from "@/lib/sales-types";

type ScoreResult = {
  total: number;
  band: QualificationBand;
  reasons: string[];
  missingInformation: string[];
  recommendedNextAction: string;
};

function bandForScore(total: number): QualificationBand {
  if (total >= 75) return "A";
  if (total >= 55) return "B";
  if (total >= 35) return "C";
  return "D";
}

function recommendedAction(band: QualificationBand, intent: LeadIntent) {
  if (band === "A") return intent === "investor" ? "Reply within 24 hours and propose a focused diligence call." : "Schedule discovery and define the concrete pilot outcome.";
  if (band === "B") return "Ask for the missing qualification details and keep active follow-up.";
  if (band === "C") return "Nurture with relevant research or product progress before asking for commitment.";
  return "Archive or disqualify unless new strategic context appears.";
}

export function scoreLead(input: SalesLeadInput): ScoreResult {
  const reasons: string[] = [];
  const missingInformation: string[] = [];
  // Only some weighted criteria can be observed from a form submission (the
  // rest, such as warm introductions or contract value, need human judgment).
  // Score earned points against the observable maximum so band A (75+) is
  // reachable; otherwise each lead type is capped below 75.
  let earned = 0;
  let observable = 0;
  const award = (weight: number, met: unknown) => {
    observable += weight;
    if (met) earned += weight;
    return Boolean(met);
  };

  if (input.intent === "investor") {
    const weights = scoreWeights.investor;
    if (award(weights.thesisFit, input.sectorsOfInterest?.toLowerCase().match(/ai|agent|fintech|web3|market|safety/))) {
      reasons.push("Sector interest overlaps the ThinkJackson thesis.");
    } else {
      missingInformation.push("Thesis fit or sectors of interest");
    }
    if (!award(weights.stageFit, input.investmentStage)) missingInformation.push("Investment stage preference");
    if (!award(weights.chequeSizeFit, input.chequeSize)) missingInformation.push("Typical cheque size");
    if (!award(weights.strategicValue, input.preferredInvolvement)) missingInformation.push("Preferred involvement");
  } else if (input.intent === "customer" || input.intent === "pilot-partner" || input.intent === "consulting") {
    const weights = scoreWeights.customer;
    if (award(weights.problemSeverity, input.primaryPainPoint && input.primaryPainPoint.length > 20)) {
      reasons.push("Problem statement has enough specificity for discovery.");
    } else {
      missingInformation.push("Problem severity");
    }
    if (!award(weights.budget, input.budgetRange)) missingInformation.push("Budget range");
    if (!award(weights.buyingAuthority, input.role?.toLowerCase().match(/founder|ceo|cto|head|director|manager|partner/))) missingInformation.push("Buying authority");
    if (!award(weights.urgency, input.urgency || input.preferredTimeline)) missingInformation.push("Timeline or urgency");
    award(weights.strategicFit, input.ventureSlug);
  } else {
    const weights = scoreWeights.partner;
    award(weights.credibility, input.organisation);
    award(weights.ecosystemRelevance, input.ventureSlug);
    if (!award(weights.technicalCompatibility, input.message.length > 80)) missingInformation.push("Specific partnership context");
    if (!award(weights.customerAccess, input.preferredNextStep)) missingInformation.push("Preferred next step");
  }

  const total = observable > 0 ? Math.round((earned / observable) * 100) : 0;
  const band = bandForScore(total);

  return {
    total,
    band,
    reasons,
    missingInformation,
    recommendedNextAction: recommendedAction(band, input.intent)
  };
}
