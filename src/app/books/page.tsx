import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { listBooks, listGenres } from "@/lib/books-store";
import { Navbar } from "@/components/navbar";
import { BookCard } from "@/components/book-card";
import { SearchFilterBar } from "@/components/search-filter-bar";

export default async function BooksPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; genre?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { search = "", genre = "" } = await searchParams;
  const [books, genres] = await Promise.all([
    listBooks({ search, genre }),
    listGenres(),
  ]);

  return (
    <>
      <Navbar userName={user.name} />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Books</h1>
            <p className="text-sm text-black/55 dark:text-white/55">
              {books.length} {books.length === 1 ? "book" : "books"}
            </p>
          </div>
          <Link
            href="/books/new"
            className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/85 dark:bg-white dark:text-black dark:hover:bg-white/90"
          >
            + Add book
          </Link>
        </div>

        <div className="mb-6">
          <SearchFilterBar genres={genres} search={search} genre={genre} />
        </div>

        {books.length === 0 ? (
          <div className="rounded-xl border border-dashed border-black/15 dark:border-white/15 p-12 text-center text-black/55 dark:text-white/55">
            No books found. {search || genre ? "Try clearing the filters." : "Add your first book!"}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
