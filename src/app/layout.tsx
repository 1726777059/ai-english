"use client";

import { useState, useEffect, useCallback } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "@/components/layout/sidebar";
import { SearchDialog } from "@/components/layout/search-dialog";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [searchOpen, setSearchOpen] = useState(false);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault();
      setSearchOpen(true);
    }
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <title>AI English — 结构化英语学习</title>
        <meta
          name="description"
          content="用 AI 整理英语笔记，按主题和场景进行闪卡练习"
        />
      </head>
      <body className="h-full flex bg-background">
        <TooltipProvider>
          <Sidebar />
          <div className="flex flex-col flex-1 min-w-0">
            <main className="flex-1 overflow-auto p-6">{children}</main>
          </div>
          <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
        </TooltipProvider>
      </body>
    </html>
  );
}
