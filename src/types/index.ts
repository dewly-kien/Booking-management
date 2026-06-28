export interface User {
  id: string;
  email: string;
  name: string;
  /** bcrypt hash — never sent to the client */
  passwordHash: string;
  createdAt: string;
}

/** User shape safe to expose to the client (no passwordHash). */
export type PublicUser = Omit<User, "passwordHash">;

export interface Book {
  id: string;
  title: string;
  author: string;
  genre: string;
  year: number;
  description: string;
  createdAt: string;
  updatedAt: string;
}

/** Fields accepted when creating/updating a book. */
export type BookInput = Omit<Book, "id" | "createdAt" | "updatedAt">;
