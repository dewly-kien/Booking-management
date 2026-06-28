import { readCollection, mutateCollection } from "./json-store";
import { createId } from "./id";
import type { Book, BookInput } from "@/types";

const COLLECTION = "books";

export interface BookQuery {
  /** Free-text match against title and author (case-insensitive). */
  search?: string;
  /** Exact genre match (case-insensitive). */
  genre?: string;
}

export async function listBooks(query: BookQuery = {}): Promise<Book[]> {
  let books = await readCollection<Book>(COLLECTION);

  const search = query.search?.trim().toLowerCase();
  if (search) {
    books = books.filter(
      (b) =>
        b.title.toLowerCase().includes(search) ||
        b.author.toLowerCase().includes(search),
    );
  }

  const genre = query.genre?.trim().toLowerCase();
  if (genre) {
    books = books.filter((b) => b.genre.toLowerCase() === genre);
  }

  // Newest first.
  return books.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listGenres(): Promise<string[]> {
  const books = await readCollection<Book>(COLLECTION);
  return [...new Set(books.map((b) => b.genre))].sort((a, b) => a.localeCompare(b));
}

export async function getBook(id: string): Promise<Book | undefined> {
  const books = await readCollection<Book>(COLLECTION);
  return books.find((b) => b.id === id);
}

export async function createBook(input: BookInput): Promise<Book> {
  return mutateCollection<Book, Book>(COLLECTION, (books) => {
    const now = new Date().toISOString();
    const book: Book = { id: createId("bk"), ...input, createdAt: now, updatedAt: now };
    return { items: [...books, book], result: book };
  });
}

/** Update a book. Returns the updated book, or undefined if not found. */
export async function updateBook(
  id: string,
  input: BookInput,
): Promise<Book | undefined> {
  return mutateCollection<Book, Book | undefined>(COLLECTION, (books) => {
    const index = books.findIndex((b) => b.id === id);
    if (index === -1) return { items: books, result: undefined };

    const updated: Book = {
      ...books[index],
      ...input,
      updatedAt: new Date().toISOString(),
    };
    const next = [...books];
    next[index] = updated;
    return { items: next, result: updated };
  });
}

/** Delete a book. Returns true if a book was removed. */
export async function deleteBook(id: string): Promise<boolean> {
  return mutateCollection<Book, boolean>(COLLECTION, (books) => {
    const next = books.filter((b) => b.id !== id);
    return { items: next, result: next.length !== books.length };
  });
}
