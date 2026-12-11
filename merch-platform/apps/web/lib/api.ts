"use client";

import { authHeaders } from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public reasons: string[] = []
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { ...(await authHeaders()) };
  if (init.body && !(init.body instanceof FormData)) headers["Content-Type"] = "application/json";
  const res = await fetch(`${API_URL}/api/v1${path}`, { ...init, headers: { ...headers, ...init.headers } });
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = body?.detail;
    if (typeof detail === "string") throw new ApiError(res.status, detail);
    if (detail && typeof detail === "object" && "message" in detail)
      throw new ApiError(res.status, String(detail.message), detail.reasons ?? []);
    if (Array.isArray(detail)) throw new ApiError(res.status, detail.map((d) => d.msg).join("; "));
    throw new ApiError(res.status, `Request failed (${res.status})`);
  }
  return body as T;
}

export type User = { id: string; email: string; display_name: string | null; role: string };

export type Asset = {
  id: string;
  url: string;
  mime_type: string;
  width: number | null;
  height: number | null;
  has_transparency: boolean;
};

export type Design = {
  id: string;
  title: string | null;
  prompt: string | null;
  source: "generated" | "uploaded";
  status: "draft" | "saved";
  generation_id: string | null;
  latest_version: number;
  asset: Asset | null;
  created_at: string;
};

export type Generation = {
  generation_id: string;
  status: "queued" | "processing" | "completed" | "failed" | "cancelled";
  prompt: string;
  variation_count: number;
  design_ids: string[];
  error_message: string | null;
};

export type Usage = { images_used_24h: number; daily_limit: number; remaining: number };

export type Readiness = {
  category: string;
  print_ready: boolean;
  effective_dpi: number;
  target_dpi: number;
  issues: { level: "error" | "warning" | "info"; code: string; message: string }[];
};

export const api = {
  me: () => request<User>("/users/me"),
  becomeCreator: (display_name: string) =>
    request("/creators", { method: "POST", body: JSON.stringify({ display_name }) }),
  generate: (prompt: string, style: string | null, variation_count: number) =>
    request<Generation>("/designs/generate", {
      method: "POST",
      body: JSON.stringify({ prompt, style, variation_count })
    }),
  generation: (id: string) => request<Generation>(`/designs/generations/${id}`),
  retryGeneration: (id: string) => request<Generation>(`/designs/generations/${id}/retry`, { method: "POST" }),
  usage: () => request<Usage>("/designs/usage"),
  designs: (status?: string) => request<Design[]>(`/designs${status ? `?status=${status}` : ""}`),
  design: (id: string) => request<Design>(`/designs/${id}`),
  updateDesign: (id: string, body: { title?: string; status?: "draft" | "saved" }) =>
    request<Design>(`/designs/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteDesign: (id: string) => request<void>(`/designs/${id}`, { method: "DELETE" }),
  upload: (file: File, title: string) => {
    const form = new FormData();
    form.append("file", file);
    form.append("title", title);
    form.append("rights_confirmed", "true");
    return request<Design>("/designs/upload", { method: "POST", body: form });
  },
  validate: (id: string, category: string) =>
    request<Readiness>(`/designs/${id}/validate`, { method: "POST", body: JSON.stringify({ category }) })
};
