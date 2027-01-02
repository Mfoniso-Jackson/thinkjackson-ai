import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// verifiedFacts is rendered on /about and the homepage. An internal note
// ("requires founder wording confirmation") once appeared there publicly.
const source = readFileSync(new URL("../data/ventures.ts", import.meta.url), "utf8");
const block = source.slice(source.indexOf("verifiedFacts: ["), source.indexOf("],", source.indexOf("verifiedFacts: [")));

test("public founder facts contain no internal notes or placeholders", () => {
  assert.ok(block.length > 20, "verifiedFacts block not found");
  assert.doesNotMatch(block, /confirm|TODO|TBD|placeholder|requires founder/i);
});
