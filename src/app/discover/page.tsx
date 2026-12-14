"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { db, Vacancy, Company, Favorite, uid } from "@/lib/db";
import { searchVacancies } from "@/lib/search";
import { CATEGORIES, REGIONS, ARRANGEMENTS } from "@/lib/constants";
import { useT } from "@/lib/i18n";
import { MapPin, Briefcase, Heart, Clock } from "lucide-react";
import { toast } from "sonner";

function DiscoverContent() {
  const t = useT();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const [category, setCategory] = useState(params.get("category") || "");
  const [region, setRegion] = useState(params.get("region") || "");
  const [arrangement, setArrangement] = useState("");
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [favIds, setFavIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    (async () => {
      setVacancies(await db.vacancies.toArray());
      setCompanies(await db.companies.toArray());
      const favs = await db.favorites.where("kind").equals("vacancy").toArray();
      setFavIds(new Set(favs.map((f) => f.refId)));
    })();
  }, []);

  const cmap = useMemo(() => new Map(companies.map((c) => [c.id, c])), [companies]);
  const results = useMemo(
    () => searchVacancies(vacancies, companies, q, { category, region, arrangement }),
    [vacancies, companies, q, category, region, arrangement]
  );

  const toggleFav = async (id: string) => {
    const existing = await db.favorites.where({ kind: "vacancy", refId: id }).first();
    if (existing) {
      await db.favorites.delete(existing.id);
      const s = new Set(favIds); s.delete(id); setFavIds(s);
      toast("Saqlanganlardan olib tashlandi");
    } else {
      await db.favorites.add({ id: uid(), kind: "vacancy", refId: id, createdAt: Date.now() } as Favorite);
      const s = new Set(favIds); s.add(id); setFavIds(s);
      toast.success("Saqlandi");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-3xl font-bold">{t.nav.discover}</h1>

      <div className="mt-6 grid lg:grid-cols-[280px_1fr] gap-6">
        <aside className="space-y-4">
          <div className="card p-4">
            <label className="text-xs font-semibold text-ink/60 dark:text-cream/60">{t.filters.role}</label>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.hero.searchPlaceholder}
              className="input mt-1" />
          </div>
          <div className="card p-4 space-y-3">
            <div>
              <label className="text-xs font-semibold">{t.filters.location}</label>
              <select value={region} onChange={(e) => setRegion(e.target.value)} className="input mt-1">
                <option value="">{t.common.all}</option>
                {REGIONS.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold">Kategoriya</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="input mt-1">
                <option value="">{t.common.all}</option>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold">{t.filters.arrangement}</label>
              <div className="flex gap-1 mt-1 flex-wrap">
                <button onClick={() => setArrangement("")} className={`chip ${!arrangement ? "bg-ink text-cream" : ""}`}>All</button>
                {ARRANGEMENTS.map((a) => (
                  <button key={a} onClick={() => setArrangement(a)}
                    className={`chip ${arrangement === a ? "bg-ink text-cream" : ""}`}>
                    {t.filters[a as keyof typeof t.filters]}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={() => { setQ(""); setCategory(""); setRegion(""); setArrangement(""); }}
              className="btn-ghost w-full text-xs">{t.filters.reset}</button>
          </div>
        </aside>

        <div>
          <p className="text-sm text-ink/60 dark:text-cream/60 mb-4">
            {results.length} ta imkoniyat topildi
          </p>
          <div className="space-y-3">
            {results.length === 0 && (
              <div className="card p-12 text-center">
                <p className="text-ink/60">{t.common.empty}</p>
              </div>
            )}
            {results.map((v) => {
              const c = cmap.get(v.companyId);
              return (
                <article key={v.id} className="card p-5 hover:shadow-lg transition group animate-fade-up">
                  <div className="flex items-start gap-4">
                    <div className="grid h-12 w-12 place-items-center rounded-xl bg-orange/10 text-orange font-display font-bold text-lg shrink-0">
                      {c?.name?.[0] || "?"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link href={`/jobs/${v.id}`} className="font-display text-lg font-semibold hover:text-orange">
                            {v.title}
                          </Link>
                          <p className="text-sm text-ink/60 dark:text-cream/60">{c?.name}</p>
                        </div>
                        <button onClick={() => toggleFav(v.id)}
                          className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5">
                          <Heart className={`h-4 w-4 ${favIds.has(v.id) ? "fill-orange text-orange" : ""}`} />
                        </button>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs">
                        <span className="chip"><MapPin className="h-3 w-3" />{v.region}</span>
                        <span className="chip"><Briefcase className="h-3 w-3" />{t.filters[v.arrangement as keyof typeof t.filters]}</span>
                        {v.salaryMin && v.salaryMax && (
                          <span className="chip bg-lime/30 border-lime">
                            {v.salaryMin.toLocaleString()} – {v.salaryMax.toLocaleString()} {v.currency}
                          </span>
                        )}
                        <span className="chip"><Clock className="h-3 w-3" />{new Date(v.createdAt).toLocaleDateString()}</span>
                      </div>
                      {v.skills.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {v.skills.slice(0, 4).map((s) => (
                            <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/5">{s}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Yuklanmoqda...</div>}>
      <DiscoverContent />
    </Suspense>
  );
}
