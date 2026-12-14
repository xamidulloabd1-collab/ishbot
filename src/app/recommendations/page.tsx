"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { db, CandidateProfile, Vacancy, Company } from "@/lib/db";
import { recommendVacancies } from "@/lib/recommend";
import { useApp } from "@/lib/store";
import { MapPin, Sparkles, Heart } from "lucide-react";

export default function RecommendationsPage() {
  const { profileId } = useApp();
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);

  useEffect(() => {
    (async () => {
      if (profileId) setProfile((await db.profiles.get(profileId)) || null);
      setVacancies(await db.vacancies.toArray());
      setCompanies(await db.companies.toArray());
    })();
  }, [profileId]);

  const cmap = useMemo(() => new Map(companies.map((c) => [c.id, c])), [companies]);
  const recs = useMemo(() => recommendVacancies(profile, vacancies).slice(0, 20), [profile, vacancies]);
  const vmap = useMemo(() => new Map(vacancies.map((v) => [v.id, v])), [vacancies]);

  if (!profile) return <div className="p-12 text-center">Profil yarating va tavsiyalarni ko‘ring.</div>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold flex items-center gap-2">
        <Sparkles className="h-6 w-6 text-orange" /> Tavsiyalar
      </h1>
      <p className="text-sm text-ink/60 mt-1">
        Mahorat, kategoriya, ish tartibi, hudud va bandlik turiga asoslanib hisoblangan lokal tavsiyalar.
      </p>

      <div className="mt-6 space-y-3">
        {recs.map((r) => {
          const v = vmap.get(r.vacancyId);
          if (!v) return null;
          return (
            <article key={r.vacancyId} className="card p-5">
              <div className="flex items-start gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-orange/10 text-orange font-display font-bold">
                  {cmap.get(v.companyId)?.name[0]}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <Link href={`/jobs/${v.id}`} className="font-display font-semibold hover:text-orange">{v.title}</Link>
                    <span className="chip bg-lime/40">{(r.score * 100).toFixed(0)}% mos</span>
                  </div>
                  <p className="text-sm text-ink/60">{cmap.get(v.companyId)?.name} · <MapPin className="inline h-3 w-3" />{v.region}</p>
                  {r.reasons.length > 0 && (
                    <ul className="mt-2 flex flex-wrap gap-1">
                      {r.reasons.map((reason, i) => (
                        <li key={i} className="text-xs chip bg-orange/10 border-orange/30">{reason}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
