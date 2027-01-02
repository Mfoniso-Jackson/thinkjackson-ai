import assert from "node:assert/strict";
import test from "node:test";
import { compile } from "@mdx-js/mdx";
import { mdxOptions } from "../mdx-options.mjs";

// Compiles MDX with the site's own plugin list and checks each feature
// produces its build-time output.
async function compileToString(source) {
  return String(await compile(source, { ...mdxOptions, development: false }));
}

test("inline and display maths render to KaTeX HTML at build time", async () => {
  const out = await compileToString("Energy is $E = mc^2$.\n\n$$\n\\int_0^1 x\\,dx = \\tfrac{1}{2}\n$$\n");
  assert.match(out, /katex/);
  assert.match(out, /katex-display/);
  assert.match(out, /annotation/); // KaTeX keeps the source TeX for screen readers and copying
});

test("fenced code blocks are highlighted with a language label", async () => {
  const out = await compileToString('```python title="agent.py"\ndef act(state):\n    return policy(state)\n```\n');
  assert.match(out, /data-rehype-pretty-code-figure/);
  assert.match(out, /data-language/);
  assert.match(out, /agent\.py/);
  // Shiki colours as inline styles (no client-side highlighter), one per theme.
  assert.match(out, /--shiki-dark/);
  assert.match(out, /--shiki-light/);
});

test("GitHub-style tables compile to table elements", async () => {
  const out = await compileToString("| Agent | Effect |\n| --- | --- |\n| Tabular | None |\n");
  assert.match(out, /_components\.table|"table"/);
});

test("plain dollar amounts in prose are still allowed next to maths", async () => {
  // A single $ with no closing pair stays as text.
  const out = await compileToString("The pilot costs $500 per month.\n");
  assert.doesNotMatch(out, /katex/);
});

test("the KaTeX stylesheet matches the KaTeX that renders the maths", async () => {
  // The page loads katex/dist/katex.min.css from the top-level package, while
  // rehype-katex renders HTML with whichever katex it resolves. If they
  // differ, subscripts and fractions render misaligned.
  const { createRequire } = await import("node:module");
  const require = createRequire(import.meta.url);
  const topLevel = require("katex/package.json").version;
  const fromPlugin = createRequire(require.resolve("rehype-katex"))("katex/package.json").version;
  assert.equal(fromPlugin, topLevel);
});
