"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { Search, MapPin, Briefcase, Users, FileText, Calendar, Bot, ArrowRight } from "lucide-react";
import { CATEGORIES, REGIONS } from "@/lib/constants";

export default function HomePage() {
  const t = useT();
  const router = useRouter();
  const { setMode } = useApp();
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (loc) params.set("region", loc);
    router.push(`/discover?${params.toString()}`);
  };

  const features = [
    { icon: Briefcase, title: t.home.explore, desc: "Real lokal vakansiyalar" },
    { icon: Users, title: t.home.companies, desc: "Kompaniyalar katalogi" },
    { icon: FileText, title: t.home.resume, desc: "8 ta shablon, PDF eksport" },
    { icon: Calendar, title: t.home.track, desc: "Application Journey" },
    { icon: Bot, title: t.home.bot, desc: "Telegram simulyator" },
    { icon: Search, title: t.home.interviews, desc: "Suhbatga tayyorgarlik" },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="bg-orange/10 dark:bg-orange/5 border-b border-black/5 dark:border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <p className="chip bg-white/70 dark:bg-white/10 mb-4">{t.slogan}</p>
          <h1 className="font-display text-4xl md:text-6xl font-bold tracking-tight max-w-3xl">
            {t.hero.title}
          </h1>
          <p className="mt-4 text-lg text-ink/70 dark:text-cream/70 max-w-2xl">{t.hero.subtitle}</p>

          <form onSubmit={submit} className="mt-8 grid md:grid-cols-[1fr_240px_auto] gap-3 max-w-4xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-ink/40" />
              <input
                value={q} onChange={(e) => setQ(e.target.value)}
                placeholder={t.hero.searchPlaceholder}
                className="input pl-11 py-3.5 text-base"
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-ink/40" />
              <select value={loc} onChange={(e) => setLoc(e.target.value)} className="input pl-11 py-3.5">
                <option value="">{t.hero.locationPlaceholder}</option>
                {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <button className="btn-primary py-3.5 px-8 text-base">
              {t.hero.search} <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => { setMode("seeker"); router.push("/discover"); }}
              className="btn-ghost"
            >
              {t.hero.seekerCta}
            </button>
            <button
              onClick={() => { setMode("employer"); router.push("/employer"); }}
              className="btn-ghost"
            >
              {t.hero.employerCta}
            </button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <h2 className="font-display text-2xl md:text-3xl font-bold">{t.home.categories}</h2>
        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/discover?category=${encodeURIComponent(c)}`}
              className="chip hover:bg-orange hover:text-white hover:border-orange transition">
              {c}
            </Link>
          ))}
        </div>
      </section>

      {/* Features grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid md:grid-cols-3 gap-4">
          {features.map((f) => (
            <div key={f.title} className="card p-6 hover:shadow-lg transition">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange/10 text-orange mb-4">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-semibold">{f.title}</h3>
              <p className="text-sm text-ink/60 dark:text-cream/60 mt-1">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14">
        <h2 className="font-display text-2xl md:text-3xl font-bold">{t.home.faq}</h2>
        <div className="mt-6 space-y-3">
          {[
            ["IshBot haqiqiy backend bilan ishlaydimi?", "Yo‘q. Barcha ma’lumotlar IndexedDB da lokal saqlanadi. Bu demo platforma."],
            ["Arizalar haqiqiy ish beruvchiga yuboriladimi?", "Yo‘q, arizalar faqat lokal muhitda saqlanadi."],
            ["Telegram bot simulyatori haqiqiy botmi?", "Yo‘q, bu lokal state-machine simulyatori."],
          ].map(([q, a]) => (
            <details key={q} className="card p-4">
              <summary className="font-semibold cursor-pointer">{q}</summary>
              <p className="mt-2 text-sm text-ink/70 dark:text-cream/70">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
