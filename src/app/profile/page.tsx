import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { Navbar } from "@/components/navbar";
import { ProfileForm } from "@/components/profile-form";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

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
        <h1 className="mb-6 mt-2 text-2xl font-bold">Your profile</h1>
        <ProfileForm user={user} />
      </main>
    </>
  );
}
