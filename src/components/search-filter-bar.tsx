import Link from "next/link";

/**
 * Plain GET form — submitting navigates to /books?search=&genre= and the page
 * re-renders server-side with the filtered list. Works without client JS.
 */
export function SearchFilterBar({
  genres,
  search,
  genre,
}: {
  genres: string[];
  search: string;
  genre: string;
}) {
  const inputClass =
    "rounded-md border border-black/15 dark:border-white/15 bg-white dark:bg-black/20 px-3 py-2 text-sm outline-none focus:border-black/40 dark:focus:border-white/40";

  return (
    <form method="GET" action="/books" className="flex flex-wrap items-end gap-2">
      <div className="flex-1 min-w-[180px]">
        <label htmlFor="search" className="mb-1 block text-xs font-medium text-black/60 dark:text-white/60">
          Search
        </label>
        <input
          id="search"
          name="search"
          type="search"
          defaultValue={search}
          placeholder="Title or author…"
          className={`${inputClass} w-full`}
        />
      </div>

      <div>
        <label htmlFor="genre" className="mb-1 block text-xs font-medium text-black/60 dark:text-white/60">
          Genre
        </label>
        <select id="genre" name="genre" defaultValue={genre} className={inputClass}>
          <option value="">All genres</option>
          {genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/85 dark:bg-white dark:text-black dark:hover:bg-white/90"
      >
        Apply
      </button>

      {(search || genre) && (
        <Link
          href="/books"
          className="rounded-md border border-black/10 dark:border-white/15 px-4 py-2 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10"
        >
          Clear
        </Link>
      )}
    </form>
  );
}
