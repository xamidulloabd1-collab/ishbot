"use client";
import { Suspense, useEffect } from "react";
import { TopNav } from "./TopNav";
import { ThemeProvider } from "./ThemeProvider";
import { seedIfEmpty } from "@/lib/seed";
import { Toaster } from "sonner";
import { Onboarding } from "@/components/onboarding/Onboarding";

export function Shell({ children }: { children: React.ReactNode }) {
  useEffect(() => { seedIfEmpty().catch(console.error); }, []);
  return (
    <ThemeProvider>
      <Suspense fallback={<div className="h-16 border-b border-black/5 dark:border-white/10" />}>
        <TopNav />
      </Suspense>
      <main className="min-h-[calc(100vh-4rem)]">{children}</main>
      <footer className="border-t border-black/5 dark:border-white/10 py-8 text-center text-sm text-ink/60 dark:text-cream/60">
        IshBot — Career Discovery Marketplace · Local demo
      </footer>
      <Onboarding />
      <Toaster position="top-right" richColors />
    </ThemeProvider>
  );
}
