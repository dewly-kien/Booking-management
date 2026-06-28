"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Book } from "@/types";

const inputClass =
  "w-full rounded-md border border-black/15 dark:border-white/15 bg-white dark:bg-black/20 px-3 py-2 text-sm outline-none focus:border-black/40 dark:focus:border-white/40";

/** Create mode when `book` is undefined; edit mode otherwise. */
export function BookForm({ book }: { book?: Book }) {
  const router = useRouter();
  const isEdit = Boolean(book);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());

    try {
      const res = await fetch(isEdit ? `/api/books/${book!.id}` : "/api/books", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        setLoading(false);
        return;
      }

      router.push("/books");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium">
          Title
        </label>
        <input id="title" name="title" required defaultValue={book?.title} className={inputClass} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="author" className="mb-1 block text-sm font-medium">
            Author
          </label>
          <input id="author" name="author" required defaultValue={book?.author} className={inputClass} />
        </div>
        <div>
          <label htmlFor="genre" className="mb-1 block text-sm font-medium">
            Genre
          </label>
          <input id="genre" name="genre" required defaultValue={book?.genre} className={inputClass} />
        </div>
      </div>

      <div>
        <label htmlFor="year" className="mb-1 block text-sm font-medium">
          Year
        </label>
        <input
          id="year"
          name="year"
          type="number"
          required
          defaultValue={book?.year ?? new Date().getFullYear()}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={book?.description}
          className={inputClass}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/85 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-white/90"
        >
          {loading ? "Saving…" : isEdit ? "Save changes" : "Add book"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/books")}
          className="rounded-md border border-black/10 dark:border-white/15 px-4 py-2 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
