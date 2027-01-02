import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// data/case-studies.ts has no imports, so Node can load it directly.
const { caseStudies, caseStudySectionOrder } = await import("../data/case-studies.ts");
const venturesSource = readFileSync(new URL("../data/ventures.ts", import.meta.url), "utf8");

test("the template has the brief's eleven sections", () => {
  assert.equal(caseStudySectionOrder.length, 11);
});

test("every case study fills every section and labels its status", () => {
  for (const study of caseStudies) {
    for (const [key] of caseStudySectionOrder) {
      const section = study[key];
      assert.ok(section, `${study.ventureSlug}: missing ${key}`);
      assert.ok(["completed", "ongoing", "proposed"].includes(section.status), `${study.ventureSlug}: ${key} status`);
      assert.ok((section.paragraphs?.length ?? 0) + (section.points?.length ?? 0) > 0, `${study.ventureSlug}: ${key} is empty`);
    }
  }
});

test("every case study belongs to a venture that exists", () => {
  for (const study of caseStudies) {
    assert.ok(venturesSource.includes(`slug: "${study.ventureSlug}"`), study.ventureSlug);
  }
});

test("links into the project's repository are pinned to the checked commit", () => {
  for (const study of caseStudies.filter((item) => item.source.repositoryUrl)) {
    const fileLinks = [...study.repository.links, ...study.demonstration.links]
      .map((link) => link.href)
      .filter((href) => href.startsWith(`${study.source.repositoryUrl}/blob/`));
    assert.ok(fileLinks.length > 0, study.ventureSlug);
    for (const href of fileLinks) {
      assert.ok(href.includes(`/blob/${study.source.commit}/`), href);
    }
  }
});

test("private case studies link to no code", () => {
  for (const study of caseStudies.filter((item) => !item.source.repositoryUrl)) {
    const hrefs = [...study.repository.links, ...study.demonstration.links].map((link) => link.href);
    assert.ok(hrefs.every((href) => !href.includes("github.com")), study.ventureSlug);
  }
});

test("renamed ventures redirect their former URLs", () => {
  const config = readFileSync(new URL("../next.config.ts", import.meta.url), "utf8");
  for (const [, former] of venturesSource.matchAll(/formerSlugs: \[([^\]]*)\]/g)) {
    for (const [, slug] of former.matchAll(/"([^"]+)"/g)) {
      assert.ok(config.includes(`source: "/projects/${slug}"`), slug);
      assert.ok(config.includes(`source: "/projects/${slug}/:path*"`), slug);
    }
  }
});
