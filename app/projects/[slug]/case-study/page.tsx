import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/container";
import { CTASection } from "@/components/cta-section";
import { Reveal } from "@/components/reveal";
import {
  caseStudies,
  caseStudySectionOrder,
  caseStudyStatusLabel,
  getCaseStudy,
  type CaseStudy,
  type CaseStudyLink,
  type CaseStudyStatus
} from "@/data/case-studies";
import { publicVentures } from "@/data/ventures";
import { formatDate } from "@/lib/utils";

type CaseStudyPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return caseStudies.map((study) => ({ slug: study.ventureSlug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return {};
  const path = `/projects/${slug}/case-study`;
  return {
    title: study.title,
    description: study.summary,
    alternates: { canonical: path },
    openGraph: { title: study.title, description: study.summary, url: path, type: "article" }
  };
}

const statusStyles: Record<CaseStudyStatus, string> = {
  completed: "border-signal/40 bg-signal/10 text-signal",
  ongoing: "border-volt/40 bg-volt/10 text-volt",
  proposed: "border-line bg-white/5 text-steel"
};

function StatusBadge({ status }: { status: CaseStudyStatus }) {
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 font-mono text-xs ${statusStyles[status]}`}>
      {caseStudyStatusLabel[status]}
    </span>
  );
}

function LinkList({ links }: { links: readonly CaseStudyLink[] }) {
  if (links.length === 0) return null;
  return (
    <ul className="mt-5 grid gap-3 sm:grid-cols-2">
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className="block h-full rounded-lg border border-line bg-white/[0.035] p-4 transition hover:border-signal/40"
          >
            <span className="text-sm font-semibold text-signal">{link.label}</span>
            {link.note ? <span className="mt-1 block text-sm leading-6 text-steel">{link.note}</span> : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function SectionBody({ study, sectionKey }: { study: CaseStudy; sectionKey: (typeof caseStudySectionOrder)[number][0] }) {
  const section = study[sectionKey];
  return (
    <>
      {sectionKey === "architecture" ? (
        <ol aria-label="Market lifecycle" className="mb-6 flex flex-wrap items-center gap-2">
          {study.architecture.flow.map((step, index) => (
            <li key={step} className="flex items-center gap-2">
              <span className="rounded-md border border-line bg-white/5 px-3 py-1.5 font-mono text-xs text-white">{step}</span>
              {index < study.architecture.flow.length - 1 ? (
                <span aria-hidden="true" className="text-steel">
                  →
                </span>
              ) : null}
            </li>
          ))}
        </ol>
      ) : null}
      {section.paragraphs ? (
        <div className="space-y-5 text-base leading-8 text-steel">
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      ) : null}
      {section.points ? (
        <ul className="space-y-3">
          {section.points.map((point) => (
            <li key={point} className="flex gap-3 text-base leading-8 text-steel">
              <span aria-hidden="true" className="mt-3.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {sectionKey === "repository" ? <LinkList links={study.repository.links} /> : null}
      {sectionKey === "demonstration" ? <LinkList links={study.demonstration.links} /> : null}
    </>
  );
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  const venture = publicVentures.find((item) => item.slug === slug);
  if (!study || !venture) notFound();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: study.title,
    description: study.summary,
    dateModified: study.source.date,
    url: `https://thinkjackson.com/projects/${slug}/case-study`,
    author: { "@id": "https://thinkjackson.com/#person" },
    about: study.source.repositoryUrl
      ? { "@type": "SoftwareSourceCode", name: venture.name, codeRepository: study.source.repositoryUrl }
      : { "@type": "SoftwareApplication", name: venture.name }
  };

  return (
    <>
      <section className="py-24 sm:py-32">
        <Container>
          <Reveal>
            <Link
              href={`/projects/${slug}`}
              className="font-mono text-xs uppercase tracking-[0.24em] text-signal hover:text-white active:text-white"
            >
              {venture.name}
            </Link>
            <div className="mt-8 max-w-5xl">
              <p className="font-mono text-sm uppercase tracking-[0.3em] text-volt">Case study · {venture.statusLabel}</p>
              <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl">{study.title}</h1>
              <p className="mt-7 max-w-3xl text-lg leading-8 text-steel">{study.summary}</p>
              <p className="mt-6 font-mono text-xs leading-6 text-steel">
                {study.source.repositoryUrl ? (
                  <>
                    Checked against the public repository at commit{" "}
                    <Link href={`${study.source.repositoryUrl}/tree/${study.source.commit}`} className="text-signal hover:text-white">
                      {study.source.commit.slice(0, 7)}
                    </Link>
                  </>
                ) : (
                  <>Checked against the private repository at commit {study.source.commit.slice(0, 7)}</>
                )}
                , {formatDate(study.source.date)}. Each section is marked completed, ongoing or proposed.
              </p>
            </div>
          </Reveal>
        </Container>
      </section>

      <div className="border-t border-line">
        <Container className="grid gap-12 py-16 lg:grid-cols-[14rem_1fr]">
          <nav aria-label="Case study sections" className="hidden lg:block">
            <ol className="sticky top-24 space-y-2 text-sm">
              {caseStudySectionOrder.map(([key, label], index) => (
                <li key={key}>
                  <a href={`#${key}`} className="flex gap-3 text-steel hover:text-white">
                    <span className="font-mono text-xs text-volt">{String(index + 1).padStart(2, "0")}</span>
                    {label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="max-w-3xl space-y-16">
            {caseStudySectionOrder.map(([key, label], index) => (
              <section key={key} id={key} className="scroll-mt-24">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="font-mono text-xs text-volt">{String(index + 1).padStart(2, "0")}</span>
                  <h2 className="text-2xl font-semibold text-white">{label}</h2>
                  <StatusBadge status={study[key].status} />
                </div>
                <div className="mt-6">
                  <SectionBody study={study} sectionKey={key} />
                </div>
              </section>
            ))}
          </div>
        </Container>
      </div>

      <CTASection />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </>
  );
}
