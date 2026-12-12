import assert from "node:assert/strict";
import { register } from "node:module";
import test from "node:test";

// Resolve the "@/" path alias to the repo root so the TypeScript module can be
// imported directly (Node strips the types).
const root = new URL("../", import.meta.url).href;
const loader = `
export async function resolve(specifier, context, next) {
  if (specifier.startsWith("@/")) return next(${JSON.stringify(root)} + specifier.slice(2) + ".ts", context);
  return next(specifier, context);
}`;
register(`data:text/javascript,${encodeURIComponent(loader)}`, import.meta.url);

const { scoreLead } = await import("../lib/sales-scoring.ts");

const base = { fullName: "Test Lead", email: "lead@example.com", organisation: "Example Org", message: "Hello", consent: true };

test("a fully qualified investor lead reaches band A", () => {
  const result = scoreLead({
    ...base,
    intent: "investor",
    sectorsOfInterest: "AI agents and fintech",
    investmentStage: "Pre-seed",
    chequeSize: "50k-250k",
    preferredInvolvement: "Board observer"
  });
  assert.equal(result.total, 100);
  assert.equal(result.band, "A");
  assert.deepEqual(result.missingInformation, []);
});

test("a fully qualified customer lead reaches band A", () => {
  const result = scoreLead({
    ...base,
    intent: "pilot-partner",
    primaryPainPoint: "Manual reconciliation takes our team two days every week",
    budgetRange: "10k-50k",
    role: "Head of Operations",
    preferredTimeline: "Next quarter",
    ventureSlug: "gratifi"
  });
  assert.equal(result.band, "A");
});

test("a fully qualified partner lead reaches band A", () => {
  const result = scoreLead({
    ...base,
    intent: "strategic-partner",
    ventureSlug: "massifx",
    message: "We run a developer ecosystem programme and want to explore a technical integration with your platform.",
    preferredNextStep: "Intro call"
  });
  assert.equal(result.band, "A");
});

test("an empty lead lands in band D with its gaps listed", () => {
  const result = scoreLead({ ...base, organisation: "", intent: "investor" });
  assert.equal(result.total, 0);
  assert.equal(result.band, "D");
  assert.ok(result.missingInformation.length >= 4);
});

test("partial investor detail stays below band A", () => {
  const result = scoreLead({ ...base, intent: "investor", sectorsOfInterest: "AI", investmentStage: "Seed" });
  assert.ok(result.total < 75);
  assert.notEqual(result.band, "A");
});
