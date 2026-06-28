"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

type Mode = "login" | "register";

const COPY = {
  login: {
    title: "Sign in",
    submit: "Sign in",
    endpoint: "/api/auth/login",
    altText: "Don't have an account?",
    altHref: "/register",
    altLabel: "Create one",
  },
  register: {
    title: "Create account",
    submit: "Create account",
    endpoint: "/api/auth/register",
    altText: "Already have an account?",
    altHref: "/login",
    altLabel: "Sign in",
  },
} as const;

const inputClass =
  "w-full rounded-md border border-black/15 dark:border-white/15 bg-white dark:bg-black/20 px-3 py-2 text-sm outline-none focus:border-black/40 dark:focus:border-white/40";

export function AuthForm({ mode }: { mode: Mode }) {
  const copy = COPY[mode];
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());

    try {
      const res = await fetch(copy.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        setLoading(false);
        return;
      }

      // Only allow same-site paths; reject "//host" and "/\host" open redirects.
      const next = searchParams.get("next") ?? "/books";
      const safeNext = /^\/(?![/\\])/.test(next) ? next : "/books";
      router.replace(safeNext);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto mt-16 w-full max-w-sm px-4">
      <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-white/5 p-6 shadow-sm">
        <h1 className="mb-1 text-center text-xl font-semibold">📚 {copy.title}</h1>
        <p className="mb-6 text-center text-sm text-black/55 dark:text-white/55">
          Book Manager
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-medium">
                Name
              </label>
              <input id="name" name="name" type="text" required className={inputClass} />
            </div>
          )}

          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              minLength={mode === "register" ? 6 : undefined}
              className={inputClass}
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/85 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-white/90"
          >
            {loading ? "Please wait…" : copy.submit}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-black/55 dark:text-white/55">
          {copy.altText}{" "}
          <Link href={copy.altHref} className="font-medium underline underline-offset-2">
            {copy.altLabel}
          </Link>
        </p>
      </div>
    </div>
  );
}
