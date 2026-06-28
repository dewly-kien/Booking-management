import Link from "next/link";
import { LogoutButton } from "./logout-button";

export function Navbar({ userName }: { userName: string }) {
  return (
    <header className="border-b border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/books" className="flex items-center gap-2 font-semibold">
          <span aria-hidden className="text-xl">
            📚
          </span>
          Book Manager
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/profile"
            className="hidden text-sm text-black/60 dark:text-white/60 hover:underline sm:inline"
          >
            {userName}
          </Link>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
