"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  projectPhaseLabel,
  projectTypeLabel,
  type ProjectIndexItem,
  type ProjectPhase,
  type ProjectType
} from "@/lib/project-index-types";

type TypeFilter = ProjectType | "all";
type PhaseFilter = ProjectPhase | "all";

const typeOrder: TypeFilter[] = ["all", "research", "engineering", "product"];
const phaseOrder: PhaseFilter[] = ["all", "research", "in-development", "in-production"];

function isType(value: string | null): value is ProjectType {
  return value === "research" || value === "engineering" || value === "product";
}

function isPhase(value: string | null): value is ProjectPhase {
  return value === "research" || value === "in-development" || value === "in-production";
}

function FilterGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  optionLabel,
  count
}: {
  label: string;
  options: T[];
  value: T;
  onChange: (value: T) => void;
  optionLabel: (value: T) => string;
  count: (value: T) => number;
}) {
  return (
    <fieldset>
      <legend className="font-mono text-xs uppercase tracking-[0.22em] text-steel">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = option === value;
          const total = count(option);
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              disabled={total === 0 && !selected}
              onClick={() => onChange(option)}
              className={`min-h-10 rounded-full border px-4 text-sm transition focus:outline-none focus:ring-2 focus:ring-signal disabled:cursor-not-allowed disabled:opacity-40 ${
                selected ? "border-signal bg-signal text-ink" : "border-line bg-white/5 text-steel hover:border-signal/60 hover:text-white"
              }`}
            >
              {optionLabel(option)} <span className={selected ? "text-ink/70" : "text-steel/70"}>{total}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function ProjectIndex({ items }: { items: ProjectIndexItem[] }) {
  const [type, setType] = useState<TypeFilter>("all");
  const [phase, setPhase] = useState<PhaseFilter>("all");

  // Filters live in the URL (?type=…&phase=…) so a filtered view can be
  // shared. Read once on load; the static page renders the full list first.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlType = params.get("type");
    const urlPhase = params.get("phase");
    if (isType(urlType)) setType(urlType);
    if (isPhase(urlPhase)) setPhase(urlPhase);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (type === "all") params.delete("type");
    else params.set("type", type);
    if (phase === "all") params.delete("phase");
    else params.set("phase", phase);
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }, [type, phase]);

  const visible = useMemo(
    () => items.filter((item) => (type === "all" || item.type === type) && (phase === "all" || item.phase === phase)),
    [items, type, phase]
  );

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-2">
        <FilterGroup
          label="Type"
          options={typeOrder}
          value={type}
          onChange={setType}
          optionLabel={(value) => (value === "all" ? "All" : projectTypeLabel[value])}
          count={(value) => items.filter((item) => (value === "all" || item.type === value) && (phase === "all" || item.phase === phase)).length}
        />
        <FilterGroup
          label="Stage"
          options={phaseOrder}
          value={phase}
          onChange={setPhase}
          optionLabel={(value) => (value === "all" ? "All" : projectPhaseLabel[value])}
          count={(value) => items.filter((item) => (value === "all" || item.phase === value) && (type === "all" || item.type === type)).length}
        />
      </div>

      <p className="mt-8 font-mono text-xs text-steel" aria-live="polite">
        Showing {visible.length} of {items.length} projects
      </p>

      <ul className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((item) => (
          <li key={item.id}>
            <article className="flex h-full flex-col rounded-lg border border-line bg-white/[0.035] p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-signal/10 px-2 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-signal">
                  {projectTypeLabel[item.type]}
                </span>
                <span className="rounded-md border border-line px-2 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-steel">
                  {item.statusLabel}
                </span>
                {item.flagship ? (
                  <span className="rounded-md bg-volt/10 px-2 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-volt">
                    Flagship
                  </span>
                ) : null}
              </div>
              <p className="mt-5 font-mono text-xs uppercase tracking-[0.2em] text-steel">{item.category}</p>
              <h3 className="mt-2 text-xl font-semibold text-white">
                <Link href={item.href} className="hover:text-signal">
                  {item.title}
                </Link>
              </h3>
              <p className="mt-3 flex-1 text-sm leading-6 text-steel">{item.summary}</p>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
                <Link href={item.href} className="text-signal hover:text-white">
                  {item.type === "product" ? "Venture brief" : "Details"}
                </Link>
                {item.caseStudyHref ? (
                  <Link href={item.caseStudyHref} className="text-signal hover:text-white">
                    Case study
                  </Link>
                ) : null}
                {item.repositoryUrl ? (
                  <Link href={item.repositoryUrl} className="text-signal hover:text-white">
                    Code
                  </Link>
                ) : null}
              </div>
            </article>
          </li>
        ))}
      </ul>

      {visible.length === 0 ? (
        <p className="mt-8 text-sm text-steel">
          Nothing matches those filters.{" "}
          <button
            type="button"
            onClick={() => {
              setType("all");
              setPhase("all");
            }}
            className="font-semibold text-signal hover:text-white"
          >
            Clear filters
          </button>
        </p>
      ) : null}
    </div>
  );
}
