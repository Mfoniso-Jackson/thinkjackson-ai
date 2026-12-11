"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, type User } from "@/lib/api";
import { signOut } from "@/lib/auth";

export function Nav() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);

  // Re-check on navigation so the nav reflects sign-in and sign-out.
  useEffect(() => {
    api.me().then(setUser).catch(() => setUser(null));
  }, [pathname]);

  return (
    <header className="nav">
      <nav className="container" aria-label="Main">
        <Link href="/" className="brand">
          Merch Studio<small>working title</small>
        </Link>
        <div className="links">
          <Link href="/studio">Studio</Link>
          <Link href="/designs">My designs</Link>
          {user ? (
            <button
              className="btn small"
              onClick={async () => {
                await signOut();
                setUser(null);
                router.push("/login");
              }}
            >
              Sign out
            </button>
          ) : (
            <Link href="/login" className="btn small">
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
