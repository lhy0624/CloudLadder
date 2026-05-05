import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cloud Ladder",
  description: "数学社区与题库（社区帖子 + LaTeX 题库）",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen font-sans antialiased">
        <SiteHeader />
        <main className="mx-auto max-w-3xl px-4 py-10 md:py-14">{children}</main>
      </body>
    </html>
  );
}
