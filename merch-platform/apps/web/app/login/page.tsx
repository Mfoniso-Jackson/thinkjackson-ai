"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { DEV_AUTH, resetPassword, signIn, signUp, supabase } from "@/lib/auth";

type Mode = "signin" | "signup" | "reset";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const sell = params.get("intent") === "sell";
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [shopName, setShopName] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const devOnly = !supabase() && DEV_AUTH;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      if (mode === "reset") {
        await resetPassword(email);
        setMessage("If that email has an account, a reset link is on its way.");
        return;
      }
      if (mode === "signup") setMessage(await signUp(email, password));
      else await signIn(email, password);

      // Only continue when a session exists (signup may require email confirmation).
      const user = await api.me().catch(() => null);
      if (!user) return;
      if (sell && shopName.trim()) {
        await api.becomeCreator(shopName.trim()).catch((err) => {
          if (!(err instanceof ApiError && err.status === 409)) throw err;
        });
      }
      router.push("/studio");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card stack" style={{ maxWidth: 440, margin: "0 auto" }}>
      <h1 style={{ fontSize: 28 }}>
        {mode === "signup" ? "Create your account" : mode === "reset" ? "Reset password" : "Sign in"}
      </h1>
      {sell && <p className="muted">Set up a creator account to sell your designs.</p>}
      {devOnly && (
        <p className="notice muted">
          Development mode: Supabase isn&apos;t configured, so any email signs you in.
        </p>
      )}
      <form className="stack" onSubmit={submit} noValidate>
        <label>
          Email
          <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {mode !== "reset" && (
          <label>
            Password
            <input
              type="password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              required={!devOnly}
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        )}
        {sell && mode !== "reset" && (
          <label>
            Shop or creator name
            <input value={shopName} maxLength={80} onChange={(e) => setShopName(e.target.value)} />
          </label>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {message && <p role="status">{message}</p>}
        <button className="btn primary" disabled={busy || !email}>
          {busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "reset" ? "Send reset link" : "Sign in"}
        </button>
      </form>
      <div className="row muted" style={{ fontSize: 14 }}>
        {mode !== "signin" && (
          <button className="btn small" onClick={() => setMode("signin")}>
            Have an account? Sign in
          </button>
        )}
        {mode !== "signup" && (
          <button className="btn small" onClick={() => setMode("signup")}>
            Create an account
          </button>
        )}
        {mode !== "reset" && !devOnly && (
          <button className="btn small" onClick={() => setMode("reset")}>
            Forgot password?
          </button>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
