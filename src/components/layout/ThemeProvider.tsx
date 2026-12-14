"use client";
import { useEffect } from "react";
import { useApp } from "@/lib/store";
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { theme } = useApp();
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      root.classList.toggle("dark", dark);
    };
    apply();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);
  return <>{children}</>;
}
