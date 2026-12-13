import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "GradePoint — VVCE Academic Calculator",
  description: "Academic performance calculator for VVCE students",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white">
        {/* Navigation */}
        <nav className="bg-slate-900 text-white shadow-lg sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Link href="/" className="flex items-center gap-2">
                <span className="text-2xl font-bold">Grade<span className="text-blue-400">Point</span></span>
              </Link>
              
              <div className="hidden md:flex items-center gap-6">
                <Link href="/" className="hover:text-blue-400 transition">Home</Link>
                <div className="relative group">
                  <button className="hover:text-blue-400 transition">Calculators</button>
                  <div className="absolute left-0 mt-0 w-48 bg-slate-800 rounded shadow-lg opacity-0 group-hover:opacity-100 transition invisible group-hover:visible">
                    <Link href="/sgpa" className="block px-4 py-2 hover:bg-slate-700 w-full text-left">SGPA Calculator</Link>
                    <Link href="/cgpa" className="block px-4 py-2 hover:bg-slate-700 w-full text-left">CGPA Calculator</Link>
                    <Link href="/ia-predictor" className="block px-4 py-2 hover:bg-slate-700 w-full text-left">IA Predictor</Link>
                    <Link href="/see-predictor" className="block px-4 py-2 hover:bg-slate-700 w-full text-left">SEE Predictor</Link>
                    <Link href="/target-planner" className="block px-4 py-2 hover:bg-slate-700 w-full text-left">Target Planner</Link>
                    <Link href="/backlog" className="block px-4 py-2 hover:bg-slate-700 w-full text-left">Backlog Tracker</Link>
                  </div>
                </div>
              </div>

              {/* Mobile Menu */}
              <div className="md:hidden">
                <details className="dropdown">
                  <summary className="cursor-pointer">☰</summary>
                </details>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main>
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-slate-100 border-t mt-12 py-8">
          <div className="max-w-7xl mx-auto px-4 text-center text-sm text-slate-600">
            <p>© 2024 GradePoint. Academic calculator for VVCE students.</p>
            <p className="mt-2">All calculations use verified VVCE regulations only. Your marks are never sent to external services.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
