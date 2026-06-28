import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/jwt";

const AUTH_PAGES = ["/login", "/register"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  const isAuthPage = AUTH_PAGES.includes(pathname);

  // Logged-in users shouldn't see login/register.
  if (session && isAuthPage) {
    return NextResponse.redirect(new URL("/books", request.url));
  }

  // Protect everything under /books and the /profile page.
  if (!session && (pathname.startsWith("/books") || pathname.startsWith("/profile"))) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/books/:path*", "/profile", "/login", "/register"],
};
