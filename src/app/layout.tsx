import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Book Manager",
  description: "Manage your book collection — JSON-backed demo app.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
