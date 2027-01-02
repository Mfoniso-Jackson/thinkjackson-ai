import type { MetadataRoute } from "next";
import { ideas, transIntelligence } from "@/data/ideas";
import { people } from "@/data/people";
import { publicVentures } from "@/data/ventures";
import { writingPosts } from "@/lib/writing";
import { caseStudies } from "@/data/case-studies";
import { listDiscoveredNodes, listEntities, listPublishedNodesByType } from "@/lib/kg-store";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [questions, predictions, entities, discoveries] = await Promise.all([
    listPublishedNodesByType("question"),
    listPublishedNodesByType("prediction"),
    listEntities(),
    listDiscoveredNodes()
  ]);

  const routes = [
    "",
    "/about",
    "/evidence",
    "/ideas",
    "/map",
    "/observatory",
    "/research",
    "/engineering",
    "/research/computational-superstition",
    "/questions",
    "/predictions",
    "/people",
    "/podcast",
    "/projects",
    "/investors",
    "/writing",
    "/timeline",
    "/now",
    "/entities",
    "/discoveries",
    "/ask",
    "/submit",
    "/consulting",
    "/contact",
    "/privacy",
    "/site-notice",
    `/ideas/${transIntelligence.slug}`,
    ...ideas.map((idea) => `/ideas/${idea.slug}`),
    ...people.map((person) => `/people/${person.slug}`),
    ...publicVentures.map((venture) => `/projects/${venture.slug}`),
    ...publicVentures.map((venture) => `/projects/${venture.slug}/deck`),

    ...questions.map((question) => `/questions/${question.slug}`),
    ...predictions.map((prediction) => `/predictions/${prediction.slug}`),
    ...caseStudies.map((study) => `/projects/${study.ventureSlug}/case-study`),
    ...entities.map((entity) => `/entities/${entity.slug}`),
    ...discoveries.map((node) => `/discoveries/${node.slug}`)
  ];

  // Only essays carry a real date. Other pages omit lastModified rather than
  // claiming every page changed on every build.
  const essays = writingPosts.map((post) => ({
    url: `https://thinkjackson.com/writing/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: "yearly" as const,
    priority: 0.7
  }));

  return [
    ...routes.map((route) => ({
      url: `https://thinkjackson.com${route}`,
      changeFrequency: route === "" ? ("weekly" as const) : ("monthly" as const),
      priority: route === "" ? 1 : 0.8
    })),
    ...essays
  ];
}
