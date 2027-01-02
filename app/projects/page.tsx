import type { Metadata } from "next";
import { Button } from "@/components/button";
import { Container } from "@/components/container";
import { Reveal } from "@/components/reveal";
import { ProjectIndex } from "@/components/project-index";
import { SectionHeading } from "@/components/section-heading";
import { buildProjectIndex } from "@/lib/project-index";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Every project by Mfoniso Jackson in one place: reinforcement learning research, AI systems in production, and ventures across autonomous markets, quant infrastructure, recognition, property intelligence, security and crypto risk. Filter by type and stage.",
  alternates: {
    canonical: "/projects"
  }
};

export default function ProjectsPage() {
  const items = buildProjectIndex();

  return (
    <>
      <section className="py-24 sm:py-32">
        <Container>
          <Reveal>
            <div className="max-w-4xl">
              <p className="font-mono text-sm uppercase tracking-[0.3em] text-signal">Projects</p>
              <h1 className="mt-6 text-balance text-5xl font-semibold tracking-tight text-white sm:text-6xl">
                Research, engineering and ventures, in one place.
              </h1>
              <p className="mt-7 text-lg leading-8 text-steel">
                The research asks the questions, the engineering builds the systems to test them, and the ventures
                find out whether the answers hold up commercially. Filter by what a project is and how far along it is.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button href="/investors">Read investor brief</Button>
                <Button href="/investors#request" variant="secondary">
                  Request materials
                </Button>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="border-y border-line bg-graphite/60 py-20">
        <Container>
          <SectionHeading eyebrow="Project index" title="Stage and evidence are separated on purpose.">
            <p>
              Each project shows where it actually is. No revenue, customer, pilot, performance or fundraising
              figures appear without verified public evidence.
            </p>
          </SectionHeading>
          <div className="mt-10">
            <ProjectIndex items={items} />
          </div>
        </Container>
      </section>
    </>
  );
}
