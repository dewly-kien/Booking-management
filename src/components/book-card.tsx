import Link from "next/link";
import type { Book } from "@/types";
import { DeleteBookButton } from "./delete-book-button";

export function BookCard({ book }: { book: Book }) {
  return (
    <article className="flex flex-col rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-white/5 p-4 shadow-sm">
      <div className="mb-2 flex items-start justify-between gap-2">
        <h3 className="font-semibold leading-snug">{book.title}</h3>
        <span className="shrink-0 rounded-full bg-black/5 dark:bg-white/10 px-2 py-0.5 text-xs text-black/60 dark:text-white/60">
          {book.year}
        </span>
      </div>

      <p className="text-sm text-black/70 dark:text-white/70">by {book.author}</p>
      <span className="mt-1 inline-block w-fit rounded bg-indigo-500/10 px-2 py-0.5 text-xs font-medium text-indigo-600 dark:text-indigo-300">
        {book.genre}
      </span>

      {book.description && (
        <p className="mt-3 line-clamp-3 text-sm text-black/60 dark:text-white/55">
          {book.description}
        </p>
      )}

      <div className="mt-4 flex items-center gap-2 pt-2">
        <Link
          href={`/books/${book.id}/edit`}
          className="rounded-md border border-black/10 dark:border-white/15 px-2.5 py-1 text-xs font-medium hover:bg-black/5 dark:hover:bg-white/10"
        >
          Edit
        </Link>
        <DeleteBookButton id={book.id} title={book.title} />
      </div>
    </article>
  );
}
