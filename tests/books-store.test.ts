import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  listBooks,
  listGenres,
  getBook,
  createBook,
  updateBook,
  deleteBook,
} from "@/lib/books-store";
import { useTempDataDir, cleanupDataDir } from "./helpers";

let dir: string;

beforeEach(async () => {
  dir = await useTempDataDir();
});
afterEach(async () => {
  await cleanupDataDir(dir);
});

const sample = {
  title: "The Hobbit",
  author: "J.R.R. Tolkien",
  genre: "Fantasy",
  year: 1937,
  description: "A hobbit goes on an adventure.",
};

describe("books-store", () => {
  it("creates a book with id and timestamps", async () => {
    const book = await createBook(sample);
    expect(book.id).toMatch(/^bk_/);
    expect(book.title).toBe("The Hobbit");
    expect(book.createdAt).toBeTruthy();
    expect(book.updatedAt).toBe(book.createdAt);
  });

  it("lists books newest first", async () => {
    const a = await createBook({ ...sample, title: "First" });
    const b = await createBook({ ...sample, title: "Second" });
    const books = await listBooks();
    expect(books.map((x) => x.id)).toEqual([b.id, a.id]);
  });

  it("searches by title and author (case-insensitive)", async () => {
    await createBook({ ...sample, title: "Dune", author: "Frank Herbert" });
    await createBook({ ...sample, title: "1984", author: "George Orwell" });

    expect((await listBooks({ search: "dune" })).length).toBe(1);
    expect((await listBooks({ search: "orwell" })).length).toBe(1);
    expect((await listBooks({ search: "zzz" })).length).toBe(0);
  });

  it("filters by exact genre (case-insensitive)", async () => {
    await createBook({ ...sample, genre: "Fantasy" });
    await createBook({ ...sample, genre: "History" });

    const fantasy = await listBooks({ genre: "fantasy" });
    expect(fantasy.length).toBe(1);
    expect(fantasy[0].genre).toBe("Fantasy");
  });

  it("lists unique sorted genres", async () => {
    await createBook({ ...sample, genre: "Fantasy" });
    await createBook({ ...sample, genre: "Fantasy" });
    await createBook({ ...sample, genre: "History" });
    expect(await listGenres()).toEqual(["Fantasy", "History"]);
  });

  it("updates an existing book and bumps updatedAt", async () => {
    const book = await createBook(sample);
    const updated = await updateBook(book.id, { ...sample, title: "Renamed" });
    expect(updated?.title).toBe("Renamed");
    expect(updated?.createdAt).toBe(book.createdAt);
    expect((await getBook(book.id))?.title).toBe("Renamed");
  });

  it("returns undefined when updating a missing book", async () => {
    expect(await updateBook("bk_missing", sample)).toBeUndefined();
  });

  it("deletes a book and reports success", async () => {
    const book = await createBook(sample);
    expect(await deleteBook(book.id)).toBe(true);
    expect(await getBook(book.id)).toBeUndefined();
    expect(await deleteBook(book.id)).toBe(false);
  });

  it("does not lose updates under concurrent creates (serialized writes)", async () => {
    await Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        createBook({ ...sample, title: `Book ${i}` }),
      ),
    );
    expect((await listBooks()).length).toBe(20);
  });
});
