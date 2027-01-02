import rehypeKatex from "rehype-katex";
import rehypePrettyCode from "rehype-pretty-code";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

// Essays support GitHub-style tables, LaTeX maths ($inline$ and $$display$$,
// rendered to HTML by KaTeX at build time) and syntax-highlighted code blocks
// (Shiki, also at build time, so no highlighting JavaScript ships to the
// browser). Each token carries a dark and a light colour, and
// app/globals.css picks one to match the site theme. Shared by next.config.ts and tests/mdx.test.mjs so both compile
// MDX the same way. Syntax: docs/content-publishing-guide.md.
export const mdxOptions = {
  remarkPlugins: [remarkGfm, remarkMath],
  rehypePlugins: [
    [rehypeKatex, { strict: "warn" }],
    [rehypePrettyCode, { theme: { dark: "github-dark-dimmed", light: "github-light" }, keepBackground: false }]
  ]
};
