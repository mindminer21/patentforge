import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "PatentForge — AI Patent Application Generator",
  description: "Slusky-compliant provisional patent application generation powered by AI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 antialiased">
        <header className="border-b border-slate-200 bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-6">
            <Link href="/" className="font-bold text-xl text-slate-900 tracking-tight">
              ⚖️ PatentForge
            </Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link href="/" className="text-slate-600 hover:text-slate-900 transition-colors">
                Dashboard
              </Link>
              <Link href="/components" className="text-slate-600 hover:text-slate-900 transition-colors">
                Components
              </Link>
              <Link href="/inventions" className="text-slate-600 hover:text-slate-900 transition-colors">
                Inventions
              </Link>
            </nav>
            <div className="ml-auto text-xs text-slate-400">
              Slusky Methodology — AI Patent Drafting
            </div>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
