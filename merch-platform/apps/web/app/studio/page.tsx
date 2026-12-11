"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { DesignTile } from "@/components/design-tile";
import { api, ApiError, type Design, type Generation, type Usage } from "@/lib/api";

const STYLES = [
  ["", "No particular style"],
  ["minimalist", "Minimalist"],
  ["vintage", "Vintage screen print"],
  ["bold", "Bold graphic"],
  ["illustrative", "Illustrative"],
  ["typographic", "Typographic"]
];

const TERMINAL = new Set(["completed", "failed", "cancelled"]);

export default function StudioPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("minimalist");
  const [count, setCount] = useState(4);
  const [generation, setGeneration] = useState<Generation | null>(null);
  const [designs, setDesigns] = useState<Design[]>([]);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [error, setError] = useState<{ message: string; reasons: string[] } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const poll = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    api
      .me()
      .then(() => {
        setReady(true);
        api.usage().then(setUsage).catch(() => {});
      })
      .catch(() => router.replace("/login"));
    return () => {
      if (poll.current) clearTimeout(poll.current);
    };
  }, [router]);

  const track = useCallback(async (id: string) => {
    try {
      const gen = await api.generation(id);
      setGeneration(gen);
      if (!TERMINAL.has(gen.status)) {
        poll.current = setTimeout(() => track(id), 1500);
        return;
      }
      if (gen.status === "completed") setDesigns(await Promise.all(gen.design_ids.map(api.design)));
      api.usage().then(setUsage).catch(() => {});
    } catch {
      poll.current = setTimeout(() => track(id), 4000); // transient network error: keep polling
    }
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setDesigns([]);
    try {
      const gen = await api.generate(prompt, style || null, count);
      setGeneration(gen);
      track(gen.generation_id);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? { message: err.message, reasons: err.reasons }
          : { message: "Could not start generation", reasons: [] }
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function retry() {
    if (!generation) return;
    setError(null);
    try {
      const gen = await api.retryGeneration(generation.generation_id);
      setGeneration(gen);
      track(gen.generation_id);
    } catch (err) {
      setError({ message: err instanceof Error ? err.message : "Retry failed", reasons: [] });
    }
  }

  if (!ready) return <p className="muted">Loading…</p>;
  const working = generation && !TERMINAL.has(generation.status);

  return (
    <div className="split">
      <section className="card stack" aria-labelledby="studio-heading" style={{ alignSelf: "start" }}>
        <h1 id="studio-heading" style={{ fontSize: 28 }}>
          AI Design Studio
        </h1>
        <form className="stack" onSubmit={submit}>
          <label>
            Describe your design
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              maxLength={1000}
              placeholder="A minimalist line drawing of a heron standing in reeds"
              required
            />
          </label>
          <label>
            Style
            <select value={style} onChange={(e) => setStyle(e.target.value)}>
              {STYLES.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Variations
            <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <button className="btn primary" disabled={submitting || !!working || prompt.trim().length < 3}>
            {working ? "Generating…" : "Generate"}
          </button>
          {usage && (
            <p className="muted" style={{ margin: 0, fontSize: 14 }}>
              {usage.remaining} of {usage.daily_limit} images left today
            </p>
          )}
        </form>
        {error && (
          <div className="notice error" role="alert">
            <p style={{ margin: 0 }}>{error.message}</p>
            {error.reasons.length > 0 && (
              <ul style={{ margin: "8px 0 0" }}>
                {error.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        <p className="muted" style={{ fontSize: 14, margin: 0 }}>
          Have artwork already? <Link href="/designs">Upload it</Link>.
        </p>
      </section>

      <section aria-live="polite" aria-busy={!!working} className="stack">
        {!generation && <p className="muted">Your designs will appear here.</p>}
        {working && (
          <>
            <p className="muted">{generation.status === "queued" ? "Queued…" : "Creating your artwork…"}</p>
            <div className="grid">
              {Array.from({ length: generation.variation_count }).map((_, i) => (
                <div className="skeleton" key={i} />
              ))}
            </div>
          </>
        )}
        {generation?.status === "failed" && (
          <div className="notice error stack" role="alert">
            <p style={{ margin: 0 }}>{generation.error_message ?? "Generation failed."}</p>
            <div>
              <button className="btn small" onClick={retry}>
                Try again
              </button>
            </div>
          </div>
        )}
        {designs.length > 0 && (
          <>
            <p className="muted" style={{ margin: 0 }}>
              Save the designs you like. Unsaved drafts stay in My designs.
            </p>
            <div className="grid">
              {designs.map((d) => (
                <DesignTile
                  key={d.id}
                  design={d}
                  onChange={(nd) => setDesigns((all) => all.map((x) => (x.id === nd.id ? nd : x)))}
                  onDelete={(id) => setDesigns((all) => all.filter((x) => x.id !== id))}
                />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
