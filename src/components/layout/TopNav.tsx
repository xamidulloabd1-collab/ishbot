"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { useApp } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { Globe, Moon, Sun, BriefcaseBusiness, User, Bell, Menu, X } from "lucide-react";
import { useState } from "react";

export function TopNav() {
  const { lang, setLang, mode, setMode, theme, setTheme } = useApp();
  const t = useT();
  const path = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const seekerLinks = [
    { href: "/discover", label: t.nav.discover },
    { href: "/companies", label: t.nav.companies },
    { href: "/categories", label: "Kategoriyalar" },
    { href: "/applications", label: t.nav.applications },
    { href: "/resume", label: t.nav.resume },
    { href: "/interviews", label: "Suhbatlar" },
    { href: "/saved", label: t.nav.saved },
    { href: "/recommendations", label: "Tavsiyalar" },
    { href: "/stats", label: "Statistika" },
    { href: "/career-plan", label: "Career Plan" },
    { href: "/bot-simulator", label: t.nav.simulator },
    { href: "/sync", label: "Tashqi" },
  ];
  const employerLinks = [
    { href: "/employer", label: t.nav.hiring },
    { href: "/employer/vacancies", label: t.nav.vacancies },
    { href: "/employer/applicants", label: t.nav.applicants },
    { href: "/employer/pipeline", label: "Pipeline" },
    { href: "/employer/interviews", label: t.nav.interviews },
    { href: "/employer/reports", label: t.nav.reports },
    { href: "/employer/company", label: "Kompaniya" },
  ];
  const links = mode === "seeker" ? seekerLinks : employerLinks;

  return (
    <header className="sticky top-0 z-40 bg-cream/90 dark:bg-night/90 backdrop-blur border-b border-black/5 dark:border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <Logo />
          <nav className="hidden md:flex items-center gap-1 overflow-x-auto">
            {links.slice(0, 6).map((l) => (
              <Link key={l.href} href={l.href}
                className={`whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium transition ${
                  path?.startsWith(l.href)
                    ? "bg-ink text-cream dark:bg-orange dark:text-white"
                    : "hover:bg-black/5 dark:hover:bg-white/5"
                }`}>
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button onClick={() => setMode(mode === "seeker" ? "employer" : "seeker")}
            className="chip hover:bg-black/5 dark:hover:bg-white/5">
            {mode === "seeker" ? <User className="h-3.5 w-3.5" /> : <BriefcaseBusiness className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{mode === "seeker" ? "Seeker" : "Employer"}</span>
          </button>
          <Link href="/notifications" className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5">
            <Bell className="h-4 w-4" />
          </Link>
          <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button onClick={() => { const next = lang === "uz" ? "ru" : lang === "ru" ? "en" : "uz"; setLang(next); }}
            className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5">
            <Globe className="h-4 w-4" />
          </button>
          <Link href="/profile" className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5">
            <User className="h-4 w-4" />
          </Link>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5">
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <nav className="md:hidden border-t border-black/5 dark:border-white/10 px-4 py-3 grid grid-cols-2 gap-2 max-h-[70vh] overflow-y-auto">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)}
              className={`px-3 py-2 rounded-xl text-sm font-medium ${
                path?.startsWith(l.href) ? "bg-ink text-cream dark:bg-orange dark:text-white" : "bg-black/5 dark:bg-white/5"
              }`}>
              {l.label}
            </Link>
          ))}
        </nav>
      )}
      <nav className="md:hidden flex overflow-x-auto px-3 pb-2 gap-1">
        {links.slice(0, 6).map((l) => (
          <Link key={l.href} href={l.href}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium ${
              path?.startsWith(l.href) ? "bg-ink text-cream dark:bg-orange dark:text-white" : "bg-black/5 dark:bg-white/5"
            }`}>
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
