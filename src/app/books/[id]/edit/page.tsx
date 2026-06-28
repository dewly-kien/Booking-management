import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getBook } from "@/lib/books-store";
import { Navbar } from "@/components/navbar";
import { BookForm } from "@/components/book-form";

export default async function EditBookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const book = await getBook(id);
  if (!book) notFound();

  return (
    <>
      <Navbar userName={user.name} />
      <main className="mx-auto max-w-xl px-4 py-8">
        <Link
          href="/books"
          className="text-sm text-black/55 dark:text-white/55 hover:underline"
        >
          ← Back to books
        </Link>
        <h1 className="mb-6 mt-2 text-2xl font-bold">Edit book</h1>
        <BookForm book={book} />
      </main>
    </>
  );
}
