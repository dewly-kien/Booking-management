import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { listBooks, createBook } from "@/lib/books-store";
import { bookSchema, firstError } from "@/lib/validation";

export async function GET(request: Request) {
  if (!(await getCurrentUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const books = await listBooks({
    search: searchParams.get("search") ?? undefined,
    genre: searchParams.get("genre") ?? undefined,
  });
  return NextResponse.json({ books });
}

export async function POST(request: Request) {
  if (!(await getCurrentUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = bookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  }

  const book = await createBook(parsed.data);
  return NextResponse.json({ book }, { status: 201 });
}
