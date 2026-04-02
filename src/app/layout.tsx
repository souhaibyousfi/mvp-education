import type { Metadata } from "next";
import { Cairo, Changa } from "next/font/google";

import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
});

const changa = Changa({
  variable: "--font-changa",
  subsets: ["arabic", "latin"],
});

export const metadata: Metadata = {
  title: "المغني في الرياضيات",
  description: "منصة تعليمية لسنوات الثانوي مع فيديوهات وبث مباشر ودروس مكتوبة",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${changa.variable}`}>
      <body className="min-h-screen bg-[var(--surface)] text-[var(--ink)]">
        <div className="app-bg">
          <SiteHeader />
          <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
