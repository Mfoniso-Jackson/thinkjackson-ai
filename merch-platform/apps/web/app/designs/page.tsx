"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DesignTile } from "@/components/design-tile";
import { api, type Design } from "@/lib/api";

export default function DesignsPage() {
  const router = useRouter();
  const [designs, setDesigns] = useState<Design[] | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [rights, setRights] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api
      .designs()
      .then(setDesigns)
      .catch(() => router.replace("/login"));
  }, [router]);

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const design = await api.upload(file, title || file.name);
      setDesigns((all) => [design, ...(all ?? [])]);
      setFile(null);
      setTitle("");
      setRights(false);
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="stack" style={{ gap: 32 }}>
      <div>
        <h1>My designs</h1>
        <p className="lede">Generated and uploaded artwork. Save the ones you want to turn into products.</p>
      </div>

      <form className="card stack" onSubmit={upload} style={{ maxWidth: 560 }}>
        <h2>Upload artwork</h2>
        <label>
          PNG or JPEG, up to 25 MB. Transparent PNGs print best.
          <input
            type="file"
            accept="image/png,image/jpeg"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            required
          />
        </label>
        <label>
          Title
          <input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label style={{ display: "flex", gap: 8, alignItems: "flex-start", fontWeight: 400 }}>
          <input
            type="checkbox"
            checked={rights}
            onChange={(e) => setRights(e.target.checked)}
            style={{ width: "auto", marginTop: 4 }}
          />
          I own this artwork or have permission to use it commercially, and it doesn&apos;t include anyone
          else&apos;s trademarks or characters.
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div>
          <button className="btn primary" disabled={!file || !rights || uploading}>
            {uploading ? "Uploading…" : "Upload"}
          </button>
        </div>
      </form>

      <section aria-label="Saved designs">
        {designs === null ? (
          <p className="muted">Loading…</p>
        ) : designs.length === 0 ? (
          <p className="muted">No designs yet. Generate one in the Studio or upload artwork above.</p>
        ) : (
          <div className="grid">
            {designs.map((d) => (
              <DesignTile
                key={d.id}
                design={d}
                onChange={(nd) => setDesigns((all) => all!.map((x) => (x.id === nd.id ? nd : x)))}
                onDelete={(id) => setDesigns((all) => all!.filter((x) => x.id !== id))}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
