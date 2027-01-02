import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/container";
import { CTASection } from "@/components/cta-section";
import { Reveal } from "@/components/reveal";
import { engineeringStatusLabel, engineeringSystems } from "@/data/engineering";

const description =
  "AI systems Mfoniso Jackson has built and runs: a multi-provider AI runtime, an agent pipeline with human review, a two-layer knowledge graph, a grounded question-answering interface, and a pre-registered reinforcement learning experiment framework.";

export const metadata: Metadata = {
  title: "Engineering",
  description,
  alternates: {
    canonical: "/engineering"
  },
  openGraph: {
    title: "Engineering | ThinkJackson",
    description,
    url: "/engineering"
  }
};

function codeUrl(repositoryUrl: string, file: string) {
  return `${repositoryUrl}/${file.endsWith("/") ? "tree" : "blob"}/main/${file.replace(/\/$/, "")}`;
}

export default function EngineeringPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Engineering by Mfoniso Jackson",
    itemListElement: engineeringSystems.map((system, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "SoftwareSourceCode",
        name: system.name,
        description: system.summary,
        codeRepository: system.repositoryUrl,
        author: { "@id": "https://thinkjackson.com/#person" }
      }
    }))
  };

  return (
    <>
      <section className="py-24 sm:py-32">
        <Container>
          <Reveal>
            <p className="font-mono text-sm uppercase tracking-[0.3em] text-signal">Engineering</p>
            <h1 className="mt-6 max-w-5xl text-balance text-5xl font-semibold tracking-tight text-white sm:text-6xl">
              Systems that run, with the code to prove it.
            </h1>
            <p className="mt-7 max-w-3xl text-lg leading-8 text-steel">
              This site is itself the main engineering project: an AI runtime, research agents with human review,
              and a knowledge graph, all in production. Alongside it sits the experiment framework behind the
              flagship research. Every system below links to the files that implement it.
            </p>
          </Reveal>
          <nav aria-label="Systems on this page" className="mt-10 flex flex-wrap gap-2">
            {engineeringSystems.map((system) => (
              <a
                key={system.slug}
                href={`#${system.slug}`}
                className="rounded-full border border-line bg-white/5 px-4 py-2 text-sm text-steel hover:border-signal/60 hover:text-white"
              >
                {system.name}
              </a>
            ))}
          </nav>
        </Container>
      </section>

      {engineeringSystems.map((system, index) => (
        <section
          key={system.slug}
          id={system.slug}
          className={`scroll-mt-24 border-t border-line py-20 ${index % 2 === 0 ? "bg-graphite/60" : ""}`}
        >
          <Container>
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <span
                  className={`inline-flex rounded-full border px-3 py-1 font-mono text-xs ${
                    system.status === "in-production"
                      ? "border-signal/40 bg-signal/10 text-signal"
                      : "border-volt/40 bg-volt/10 text-volt"
                  }`}
                >
                  {engineeringStatusLabel[system.status]}
                </span>
                <h2 className="mt-5 text-3xl font-semibold text-white">{system.name}</h2>
                <p className="mt-4 text-base leading-8 text-steel">{system.summary}</p>
                <p className="mt-6 text-sm leading-7 text-steel">
                  <span className="font-semibold text-white">Problem. </span>
                  {system.problem}
                </p>
                <p className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-steel">Stack</p>
                <p className="mt-2 text-sm leading-6 text-steel">{system.stack.join(" · ")}</p>
                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
                  <Link href={system.repositoryUrl} className="text-signal hover:text-white">
                    Repository
                  </Link>
                  {system.related ? (
                    <Link href={system.related.href} className="text-signal hover:text-white">
                      {system.related.label}
                    </Link>
                  ) : null}
                </div>
              </div>

              <div className="space-y-8">
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-[0.24em] text-signal">How it works</h3>
                  <ol className="mt-4 space-y-3">
                    {system.architecture.map((step, stepIndex) => (
                      <li key={step} className="flex gap-4 text-sm leading-7 text-steel">
                        <span className="mt-0.5 font-mono text-xs text-volt">{String(stepIndex + 1).padStart(2, "0")}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-[0.24em] text-signal">Design decisions</h3>
                  <dl className="mt-4 grid gap-3">
                    {system.decisions.map((item) => (
                      <div key={item.decision} className="rounded-lg border border-line bg-white/[0.035] p-5">
                        <dt className="text-sm font-semibold leading-6 text-white">{item.decision}</dt>
                        <dd className="mt-2 text-sm leading-6 text-steel">{item.why}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-[0.24em] text-signal">Read the code</h3>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {system.files.map((file) => (
                      <li key={file}>
                        <Link
                          href={codeUrl(system.repositoryUrl, file)}
                          className="inline-flex rounded-md border border-line bg-white/5 px-3 py-1.5 font-mono text-xs text-steel hover:border-signal/60 hover:text-white"
                        >
                          {file}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Container>
        </section>
      ))}

      <CTASection />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </>
  );
}
