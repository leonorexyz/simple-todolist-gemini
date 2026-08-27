import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Simple Todo List",
  description: "A simple todo list application built with Next.js and Drizzle ORM",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 min-h-screen antialiased">
        <div className="max-w-2xl mx-auto px-4 py-8">
          {children}
        </div>
      </body>
    </html>
  );
}
