# Content Publishing Guide

ThinkJackson should publish content that makes the venture thesis inspectable. Avoid generic founder updates. Each post should clarify an original idea, explain a system, document a product decision, or create evidence for diligence.

## Writing Types

- Flagship essay: long-form thesis piece with references and durable positioning.
- Field note: shorter observation from product work, market design, or research.
- Venture memo: product-specific thesis note linked from a project page.
- Evidence update: source-backed release note or milestone.

## Maths, code and tables in essays

Essays in `content/writing/*.mdx` support three technical formats. All three render when the site is built, so readers download no extra JavaScript for them. The plugin setup lives in `mdx-options.mjs`.

**Maths** uses LaTeX, rendered by KaTeX.

- Inline: `$D = P(a \mid c=1) - P(a \mid c=0)$`
- Display: put the equation on its own lines between `$$` markers.

A lone dollar sign in prose, such as "$500 per month", stays as text. Two dollar amounts in one sentence can be read as maths; write the second one as `\$` to keep it as text.

**Code** uses fenced blocks with a language, highlighted by Shiki:

````md
```python title="metrics/cue_validity.py" {2}
def proxy_dependence(policy, states):
    on = policy.prob_causal(states, cue=1)
    return on - policy.prob_causal(states, cue=0)
```
````

- `title="..."` adds a file name above the block.
- `{2}` or `{2-4}` highlights lines.
- Inline code uses single backticks.

**Tables** use GitHub-style pipes:

```md
| Representation | Effect |
| --- | --- |
| Tabular | None |
```

Tests in `tests/mdx.test.mjs` compile samples of each format with the site's own settings, and check the KaTeX stylesheet matches the KaTeX version that renders the maths.

## Publication Checklist

- Add the MDX file to `content/writing`.
- Export `metadata` with `title`, `slug`, `date`, `excerpt`, `readingTime`, and `tags`.
- Register the post in `lib/writing.ts`.
- Link it from the related venture page through the venture data model when relevant.
- Run lint and build before publishing.

## Evidence Rules

- Do not publish revenue, users, customer counts, pilots, partnerships, grants, or performance claims unless there is a source artifact.
- If a claim needs founder confirmation, keep it in docs or mark it as source-data pending.
- Prefer exact artifacts over vague motion: repository, demo, essay, signed pilot, analytics export, or dated release note.
