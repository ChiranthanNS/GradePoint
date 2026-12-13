import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "GradePoint — VVCE Academic Calculator",
  description:
    "Academic performance calculator and planning platform for Vidyavardhaka College of Engineering (VVCE), Mysuru. All calculations are based on verified, institution-specific regulations.",
  authors: [{ name: "Wisdom Greatness" }],
  creator: "Wisdom Greatness",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Developer Credit - Visible in source */}
        <meta name="developer" content="Wisdom Greatness" />
        <meta name="copyright" content="© 2024 Wisdom Greatness. All rights reserved." />
        {/* Security Meta Tags */}
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="robots" content="index, follow" />
      </head>
      <body className="min-h-screen bg-gray-50">
        {/* Developer watermark - visible in DOM inspector */}
        <div style={{ display: 'none' }} data-developer="Wisdom Greatness" data-version="1.0.0">
          Developed by Wisdom Greatness - © {new Date().getFullYear()}
        </div>
        
        <Header />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
        <footer className="border-t bg-white mt-16">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <p className="text-center text-sm text-gray-500">
              © {new Date().getFullYear()} GradePoint. All calculations use verified VVCE regulations. 
              Your data never leaves your device.
            </p>
          </div>
        </footer>
        
        {/* Console message for developers */}
        <script dangerouslySetInnerHTML={{
          __html: `
            console.log('%c⚡ GradePoint VVCE Calculator', 'color: #3b82f6; font-size: 20px; font-weight: bold;');
            console.log('%cDeveloped by: Wisdom Greatness', 'color: #10b981; font-size: 14px; font-weight: bold;');
            console.log('%c© ${new Date().getFullYear()} All Rights Reserved', 'color: #6b7280; font-size: 12px;');
            console.log('%c🔒 Security: This application runs entirely on your device. No data is sent to any server.', 'color: #f59e0b; font-size: 12px;');
            console.log('%c⚠️  Unauthorized modification or redistribution is prohibited.', 'color: #ef4444; font-size: 12px; font-weight: bold;');
          `
        }} />
      </body>
    </html>
  );
}
