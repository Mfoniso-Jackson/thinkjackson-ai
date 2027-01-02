import assert from "node:assert/strict";
import { register } from "node:module";
import test from "node:test";

const root = new URL("../", import.meta.url).href;
const loader = `
export async function resolve(specifier, context, next) {
  if (specifier.startsWith("@/")) return next(${JSON.stringify(root)} + specifier.slice(2) + ".ts", context);
  return next(specifier, context);
}`;
register(`data:text/javascript,${encodeURIComponent(loader)}`, import.meta.url);

const { buildProjectIndex } = await import("../lib/project-index.ts");
const { engineeringSystems } = await import("../data/engineering.ts");
const items = buildProjectIndex();

test("the index has research, engineering and product entries", () => {
  for (const type of ["research", "engineering", "product"]) {
    assert.ok(items.some((item) => item.type === type), type);
  }
  assert.equal(items.filter((item) => item.type === "engineering").length, engineeringSystems.length);
});

test("ids are unique", () => {
  assert.equal(new Set(items.map((item) => item.id)).size, items.length);
});

test("the research programme is listed once, not again as a product", () => {
  assert.equal(items.filter((item) => item.href.startsWith("/research/")).length, 1);
  assert.ok(!items.some((item) => item.type === "product" && item.phase === "research"));
});

test("OmniQuantAI is flagged and links to its case study", () => {
  const omni = items.find((item) => item.id === "product-omniquantai");
  assert.ok(omni?.flagship);
  assert.equal(omni?.caseStudyHref, "/projects/omniquantai/case-study");
});
