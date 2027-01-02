import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";

// data/engineering.ts has no imports, so Node can load it directly.
const { engineeringSystems } = await import("../data/engineering.ts");

const siteRepo = "https://github.com/Mfoniso-Jackson/thinkjackson-ai";
const root = new URL("../", import.meta.url);

test("every file the Engineering page links to in this repo exists", () => {
  const missing = engineeringSystems
    .filter((system) => system.repositoryUrl === siteRepo)
    .flatMap((system) => system.files)
    .filter((file) => !existsSync(new URL(file, root)));
  assert.deepEqual(missing, []);
});

test("every system has a status, a problem, architecture and decisions", () => {
  for (const system of engineeringSystems) {
    assert.ok(["in-production", "research-code"].includes(system.status), system.slug);
    assert.ok(system.problem.length > 0, system.slug);
    assert.ok(system.architecture.length > 0, system.slug);
    assert.ok(system.decisions.length > 0, system.slug);
    assert.ok(system.files.length > 0, system.slug);
  }
});

test("system slugs are unique, since they are page anchors", () => {
  const slugs = engineeringSystems.map((system) => system.slug);
  assert.equal(new Set(slugs).size, slugs.length);
});
