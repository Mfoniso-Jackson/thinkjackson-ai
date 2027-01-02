import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/button";
import { Container } from "@/components/container";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { SocialIcon } from "@/components/social-icons";
import { engineeringSystems } from "@/data/engineering";
import { flagshipResearch, socialLinks } from "@/data/site";
import { flagshipVenture, founderProfile } from "@/data/ventures";

const description =
  "Mfoniso Jackson is an AI engineer, independent researcher and founder building adaptive intelligence systems: pre-registered reinforcement learning research, AI infrastructure in production, and ventures including OmniQuantAI.";

export const metadata: Metadata = {
  title: "About Mfoniso Jackson",
  description,
  alternates: {
    canonical: "/about"
  },
  openGraph: {
    title: "About Mfoniso Jackson | ThinkJackson",
    description,
    url: "/about",
    type: "profile"
  }
};

const productionSystems = engineeringSystems.filter((system) => system.status === "in-production");

const capabilities = [
  {
    label: "Research",
    title: "Difficult questions, tested in the open",
    body: `The flagship programme asks whether learning agents keep relying on a cue that predicted reward but never caused it, after the cue stops working. ${flagshipResearch.evidence.currentFinding.split(". ")[0]}.`,
    href: `/research/${flagshipResearch.slug}`,
    cta: "Read the research"
  },
  {
    label: "Engineering",
    title: "Systems that run, with the code public",
    body: `${productionSystems.length} systems in production behind this site, including an AI runtime that routes across five providers under hard cost limits, and research agents that never publish without human review.`,
    href: "/engineering",
    cta: "See the engineering"
  },
  {
    label: "Ventures",
    title: "Finding out what survives contact with customers",
    body: `${flagshipVenture.name} is the current focus: ${flagshipVenture.tagline.charAt(0).toLowerCase()}${flagshipVenture.tagline.slice(1)} It is a working devnet proof, moving towards a closed design-partner pilot.`,
    href: `/projects/${flagshipVenture.slug}/case-study`,
    cta: `Read the ${flagshipVenture.name} case study`
  }
] as const;

const principles = [
  {
    title: "Decide what would count as evidence before looking",
    body: "Research designs and success criteria are committed before the experiment runs, and corrections are added with a date rather than edited away."
  },
  {
    title: "Put trust rules in code, not in prompts",
    body: "Payment limits, risk approval and human review are enforced by code that an agent cannot talk its way past."
  },
  {
    title: "Say where the work stops",
    body: "Every project page separates what is built from what is ongoing or proposed, and names its limits. No traction, results or credentials appear without evidence."
  }
] as const;

const pathways = [
  { intent: "research-collaborator", title: "Research collaboration", body: "Agent behaviour under distribution shift, evaluation methodology, or replication." },
  { intent: "strategic-partner", title: "Technical partnership", body: "Agent infrastructure, market systems, or integrating with OmniQuantAI." },
  { intent: "pilot-partner", title: "Design-partner pilot", body: "A closed pilot of OmniQuantAI's agent research market." },
  { intent: "investor", title: "Investment", body: "Aligned investors for agentic financial-intelligence infrastructure." },
  { intent: "media", title: "Speaking or media", body: "Talks, podcasts and interviews on adaptive agents and AI in markets." },
  { intent: "general", title: "Something else", body: "Professional opportunities and anything that does not fit above." }
] as const;

export default function AboutPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: "https://thinkjackson.com/about",
    name: "About Mfoniso Jackson",
    mainEntity: { "@id": "https://thinkjackson.com/#person" }
  };

  return (
    <>
      <section className="py-24 sm:py-32">
        <Container>
          <Reveal>
            <div className="max-w-5xl">
              <p className="font-mono text-sm uppercase tracking-[0.3em] text-signal">{founderProfile.roles.join(" · ")}</p>
              <h1 className="mt-6 text-balance text-5xl font-semibold tracking-tight text-white sm:text-6xl">
                {founderProfile.name}
              </h1>
              <p className="mt-5 max-w-4xl text-2xl font-semibold leading-9 text-white">{founderProfile.positioning}</p>
              <p className="mt-6 max-w-4xl text-lg leading-8 text-steel">{founderProfile.bio}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button href="#work-together">Work together</Button>
                <Button href="/projects" variant="secondary">
                  Browse all projects
                </Button>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="border-y border-line bg-graphite/60 py-20">
        <Container>
          <SectionHeading eyebrow="What I do" title="Research, engineering and ventures, in one loop.">
            <p>{founderProfile.thesis}</p>
          </SectionHeading>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {capabilities.map((item) => (
              <article key={item.label} className="flex h-full flex-col rounded-lg border border-line bg-white/[0.035] p-6">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-signal">{item.label}</p>
                <h2 className="mt-3 text-xl font-semibold text-white">{item.title}</h2>
                <p className="mt-3 flex-1 text-sm leading-7 text-steel">{item.body}</p>
                <Link href={item.href} className="mt-6 text-sm font-semibold text-signal hover:text-white">
                  {item.cta} →
                </Link>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionHeading eyebrow="How I work" title="Three rules that run through everything here.">
              <p>They show up in the research methods, the code, and the way each project describes itself.</p>
            </SectionHeading>
            <div className="grid gap-3">
              {principles.map((principle) => (
                <div key={principle.title} className="rounded-lg border border-line bg-white/[0.035] p-5">
                  <h3 className="text-base font-semibold text-white">{principle.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-steel">{principle.body}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="border-y border-line bg-graphite/60 py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-signal">Background</p>
              <ul className="mt-6 space-y-3">
                {founderProfile.verifiedFacts.map((fact) => (
                  <li key={fact} className="rounded-lg border border-line bg-white/[0.035] p-5 text-sm leading-6 text-steel">
                    {fact}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-signal">Areas of work</p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {founderProfile.domains.map((domain) => (
                  <li key={domain} className="rounded-lg border border-line bg-white/[0.035] p-4 text-sm font-medium text-white">
                    {domain}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <section id="work-together" className="scroll-mt-24 py-20">
        <Container>
          <SectionHeading eyebrow="Work together" title="Pick the route that fits, and it reaches the right place.">
            <p>Each option opens the contact form with the right context filled in.</p>
          </SectionHeading>
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {pathways.map((pathway) => (
              <Link
                key={pathway.intent}
                href={`/contact?intent=${pathway.intent}&sourcePage=/about&campaign=about-${pathway.intent}`}
                className="block rounded-lg border border-line bg-white/[0.035] p-6 transition hover:border-signal/40"
              >
                <h3 className="text-lg font-semibold text-white">{pathway.title}</h3>
                <p className="mt-2 text-sm leading-6 text-steel">{pathway.body}</p>
                <span className="mt-4 inline-block text-sm font-semibold text-signal">Get in touch →</span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-t border-line bg-graphite/60 py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionHeading eyebrow="Profiles" title="Where to follow the work.">
              <p>Code on GitHub; research notes and venture updates on the others.</p>
            </SectionHeading>
            <div className="grid gap-3 sm:grid-cols-2">
              {socialLinks.map((item) =>
                "href" in item ? (
                  <Link
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-3 rounded-lg border border-line bg-white/[0.035] p-5 text-sm font-semibold text-signal hover:text-white active:text-white"
                  >
                    <SocialIcon kind={item.kind} className="h-5 w-5" />
                    {"handle" in item ? item.handle : item.label}
                  </Link>
                ) : (
                  <div
                    key={item.label}
                    className="inline-flex items-center gap-3 rounded-lg border border-line bg-white/[0.035] p-5 text-sm font-semibold text-white"
                  >
                    <SocialIcon kind={item.kind} className="h-5 w-5" />
                    {item.label}: {item.handle}
                  </div>
                )
              )}
            </div>
          </div>
        </Container>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </>
  );
}
