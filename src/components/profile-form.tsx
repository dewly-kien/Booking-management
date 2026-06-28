"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { PublicUser } from "@/types";

const inputClass =
  "w-full rounded-md border border-black/15 dark:border-white/15 bg-white dark:bg-black/20 px-3 py-2 text-sm outline-none focus:border-black/40 dark:focus:border-white/40";

export function ProfileForm({ user }: { user: PublicUser }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const payload = Object.fromEntries(form.entries());

    try {
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        setLoading(false);
        return;
      }

      setSuccess("Profile updated");
      setLoading(false);
      // Clear password fields after a successful update.
      const current = formEl.elements.namedItem("currentPassword") as HTMLInputElement | null;
      const next = formEl.elements.namedItem("newPassword") as HTMLInputElement | null;
      if (current) current.value = "";
      if (next) next.value = "";
      // Re-render the server Navbar so the header reflects the new name.
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium">
          Name
        </label>
        <input id="name" name="name" required defaultValue={user.name} className={inputClass} />
      </div>

      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          value={user.email}
          disabled
          className={`${inputClass} cursor-not-allowed opacity-60`}
        />
        <p className="mt-1 text-xs text-black/45 dark:text-white/45">
          Email cannot be changed.
        </p>
      </div>

      <fieldset className="space-y-4 rounded-md border border-black/10 dark:border-white/10 p-4">
        <legend className="px-1 text-sm font-medium">Change password</legend>
        <p className="text-xs text-black/45 dark:text-white/45">
          Leave blank to keep your current password.
        </p>
        <div>
          <label htmlFor="currentPassword" className="mb-1 block text-sm font-medium">
            Current password
          </label>
          <input
            id="currentPassword"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="newPassword" className="mb-1 block text-sm font-medium">
            New password
          </label>
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            minLength={6}
            className={inputClass}
          />
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="text-sm text-green-600 dark:text-green-400">
          {success}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/85 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-white/90"
      >
        {loading ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
