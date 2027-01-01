import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/button";
import { Container } from "@/components/container";
import { CTASection } from "@/components/cta-section";
import { Reveal } from "@/components/reveal";
import { flagshipResearch, type ResearchFindingStatus } from "@/data/site";
import { formatDate } from "@/lib/utils";

const path = `/research/${flagshipResearch.slug}`;
const { evidence } = flagshipResearch;

export const metadata: Metadata = {
  title: flagshipResearch.title,
  description: flagshipResearch.summary,
  alternates: {
    canonical: path
  },
  openGraph: {
    title: flagshipResearch.title,
    description: flagshipResearch.summary,
    url: path,
    type: "article"
  }
};

const statusLabel: Record<ResearchFindingStatus, string> = {
  supported: "Supported",
  "supported-with-correction": "Supported, with a correction",
  "not-supported": "Not supported",
  "no-effect": "No effect found"
};

function StatusBadge({ status }: { status: ResearchFindingStatus }) {
  const positive = status === "supported" || status === "supported-with-correction";
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 font-mono text-xs ${
        positive ? "border-signal/40 bg-signal/10 text-signal" : "border-line bg-white/5 text-steel"
      }`}
    >
      {statusLabel[status]}
    </span>
  );
}

export default function ComputationalSuperstitionPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Report",
        name: flagshipResearch.title,
        description: flagshipResearch.summary,
        url: evidence.reportUrl,
        author: { "@id": "https://thinkjackson.com/#person" },
        dateModified: evidence.sourceDate,
        isBasedOn: evidence.repositoryUrl
      },
      {
        "@type": "SoftwareSourceCode",
        name: "noncausal-stabilization-rl",
        codeRepository: evidence.repositoryUrl,
        programmingLanguage: "Python",
        author: { "@id": "https://thinkjackson.com/#person" }
      }
    ]
  };

  return (
    <>
      <section className="py-24 sm:py-32">
        <Container>
          <Reveal>
            <Link href="/research" className="font-mono text-xs uppercase tracking-[0.24em] text-signal hover:text-white active:text-white">
              Research
            </Link>
            <div className="mt-8 max-w-5xl">
              <p className="font-mono text-sm uppercase tracking-[0.3em] text-volt">Flagship research · Ongoing</p>
              <h1 className="mt-6 text-balance text-5xl font-semibold tracking-tight text-white sm:text-6xl">
                {flagshipResearch.title}
              </h1>
              <p className="mt-7 max-w-3xl text-lg leading-8 text-steel">{flagshipResearch.summary}</p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Button href={evidence.reportUrl}>Read the research report</Button>
                <Button href={evidence.repositoryUrl} variant="secondary">
                  View the code and data
                </Button>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="border-y border-line bg-graphite/60 py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-signal">Current finding</p>
              <h2 className="mt-4 text-3xl font-semibold text-white">Real, replicated, and dependent on representation.</h2>
            </div>
            <div className="space-y-6 text-base leading-8 text-steel">
              <p>
                <span className="font-semibold text-white">Research question. </span>
                {evidence.researchQuestion}
              </p>
              <p>
                <span className="font-semibold text-white">What the evidence shows. </span>
                {evidence.currentFinding}
              </p>
              <p className="font-mono text-xs leading-6 text-steel">
                {evidence.status} Source: the public repository at commit{" "}
                <Link
                  href={`${evidence.repositoryUrl}/tree/${evidence.sourceCommit}`}
                  className="text-signal hover:text-white"
                >
                  {evidence.sourceCommit.slice(0, 7)}
                </Link>
                , {formatDate(evidence.sourceDate)}.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <div className="max-w-3xl">
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-signal">Hypotheses and results</p>
            <h2 className="mt-4 text-3xl font-semibold text-white">Four pre-registered hypotheses, reported as they came out.</h2>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-2">
            {evidence.findings.map((finding) => (
              <article key={finding.id} className="rounded-lg border border-line bg-white/[0.035] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-sm text-volt">{finding.id}</span>
                  <StatusBadge status={finding.status} />
                </div>
                <h3 className="mt-4 text-lg font-semibold leading-7 text-white">{finding.hypothesis}</h3>
                <p className="mt-3 text-sm leading-7 text-steel">{finding.detail}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-y border-line bg-graphite/60 py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-signal">Method</p>
              <h2 className="mt-4 text-3xl font-semibold text-white">How the evidence is held to account.</h2>
            </div>
            <div>
              <ul className="grid gap-3">
                {evidence.methods.map((method) => (
                  <li key={method} className="rounded-lg border border-line bg-white/[0.035] p-5 text-sm leading-6 text-steel">
                    {method}
                  </li>
                ))}
              </ul>
              <p className="mt-8 text-base leading-8 text-steel">
                <span className="font-semibold text-white">Scope. </span>
                {evidence.scope}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr]">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-signal">Open questions</p>
              <h2 className="mt-4 text-3xl font-semibold text-white">What the work is trying to isolate next.</h2>
            </div>
            <div className="grid gap-3">
              {flagshipResearch.questions.map((question) => (
                <div key={question} className="rounded-lg border border-line bg-white/[0.035] p-5 text-sm leading-6 text-steel">
                  {question}
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="border-t border-line py-20">
        <Container>
          <div className="max-w-3xl space-y-12">
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-signal">The idea behind it</p>
            {flagshipResearch.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-2xl font-semibold text-white">{section.heading}</h2>
                <div className="mt-5 space-y-5 text-base leading-8 text-steel">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </Container>
      </section>
      <CTASection />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </>
  );
}
