"use client";

import { useState } from "react";
import { api, type Design, type Readiness } from "@/lib/api";

const CATEGORIES = [
  ["tshirt", "T-shirt"],
  ["hoodie", "Hoodie"],
  ["mug", "Mug"],
  ["tote", "Tote bag"]
] as const;

export function DesignTile({
  design,
  onChange,
  onDelete
}: {
  design: Design;
  onChange?: (d: Design) => void;
  onDelete?: (id: string) => void;
}) {
  const [category, setCategory] = useState<string>("tshirt");
  const [readiness, setReadiness] = useState<Readiness | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run<T>(fn: () => Promise<T>) {
    setBusy(true);
    setError(null);
    try {
      return await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="tile">
      <div className="art">
        {design.asset ? (
          // eslint-disable-next-line @next/next/no-img-element -- signed, short-lived URLs
          <img src={design.asset.url} alt={design.title ?? design.prompt ?? "Design"} />
        ) : (
          <span className="muted">No image</span>
        )}
      </div>
      <div className="meta">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <strong className="title">
            {design.title ?? "Untitled"}
          </strong>
          <span className={`badge ${design.status === "saved" ? "ok" : ""}`}>{design.status}</span>
        </div>
        {design.asset && (
          <span className="muted">
            {design.asset.width}×{design.asset.height}px{design.asset.has_transparency ? " · transparent" : ""}
          </span>
        )}
        <div className="row">
          {design.status !== "saved" && onChange && (
            <button
              className="btn small primary"
              disabled={busy}
              onClick={() => run(async () => onChange(await api.updateDesign(design.id, { status: "saved" })))}
            >
              Save
            </button>
          )}
          {onDelete && (
            <button
              className="btn small"
              disabled={busy}
              onClick={() =>
                confirm("Delete this design?") &&
                run(async () => {
                  await api.deleteDesign(design.id);
                  onDelete(design.id);
                })
              }
            >
              Delete
            </button>
          )}
        </div>
        <div className="row">
          <label style={{ flex: 1, fontWeight: 400 }}>
            <span className="sr-only" style={{ position: "absolute", left: -9999 }}>
              Product
            </span>
            <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Product type">
              {CATEGORIES.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button
            className="btn small"
            disabled={busy}
            onClick={() => run(async () => setReadiness(await api.validate(design.id, category)))}
          >
            Check print
          </button>
        </div>
        {readiness && (
          <div className="stack" style={{ gap: 6 }}>
            <span className={readiness.print_ready ? "badge ok" : "badge"}>
              {readiness.print_ready ? "Print-ready" : "Not print-ready"} · {readiness.effective_dpi} DPI
            </span>
            <ul className="issues">
              {readiness.issues.map((i) => (
                <li key={i.code} className={i.level}>
                  {i.message}
                </li>
              ))}
            </ul>
          </div>
        )}
        {error && (
          <p className="error" role="alert" style={{ margin: 0 }}>
            {error}
          </p>
        )}
      </div>
    </article>
  );
}
