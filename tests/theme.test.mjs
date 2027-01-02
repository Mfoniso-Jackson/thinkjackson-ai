import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

function block(selector) {
  const start = css.indexOf(selector);
  assert.ok(start >= 0, `${selector} not found`);
  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);
  return Object.fromEntries(
    [...css.slice(open + 1, close).matchAll(/(--[a-z-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()])
  );
}

const dark = block(":root {");
const lightExplicit = block(':root[data-theme="light"] {');
const lightSystem = block(':root:not([data-theme="dark"]) {');

test("both themes define every colour variable", () => {
  assert.deepEqual(Object.keys(lightExplicit).sort(), Object.keys(dark).sort());
});

test("the explicit and system light themes stay identical", () => {
  assert.deepEqual(lightSystem, lightExplicit);
});
