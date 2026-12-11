"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const DEV_AUTH = process.env.NEXT_PUBLIC_DEV_AUTH === "true";
const DEV_KEY = "merch.devUser";

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient | null {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  client ??= createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return client;
}

/** Headers that authenticate the current user to the API. */
export async function authHeaders(): Promise<Record<string, string>> {
  const sb = supabase();
  if (sb) {
    const { data } = await sb.auth.getSession();
    if (data.session) return { Authorization: `Bearer ${data.session.access_token}` };
  }
  if (DEV_AUTH) {
    const email = typeof window !== "undefined" ? window.localStorage.getItem(DEV_KEY) : null;
    if (email) return { "X-Dev-User": email };
  }
  return {};
}

export async function signIn(email: string, password: string): Promise<void> {
  const sb = supabase();
  if (sb) {
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    return;
  }
  if (!DEV_AUTH) throw new Error("Authentication is not configured");
  window.localStorage.setItem(DEV_KEY, email.trim().toLowerCase());
}

export async function signUp(email: string, password: string): Promise<string> {
  const sb = supabase();
  if (sb) {
    const { data, error } = await sb.auth.signUp({ email, password });
    if (error) throw new Error(error.message);
    return data.session ? "Account created." : "Check your email to confirm your account.";
  }
  await signIn(email, password);
  return "Signed in (development mode).";
}

export async function resetPassword(email: string): Promise<void> {
  const sb = supabase();
  if (!sb) throw new Error("Password reset requires Supabase to be configured");
  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/login`
  });
  if (error) throw new Error(error.message);
}

export async function signOut(): Promise<void> {
  await supabase()?.auth.signOut();
  if (typeof window !== "undefined") window.localStorage.removeItem(DEV_KEY);
}
