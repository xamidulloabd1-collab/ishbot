"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db, Application, Vacancy } from "@/lib/db";
import { useT } from "@/lib/i18n";
import { STATUS_COLORS } from "@/lib/constants";
import { useApp } from "@/lib/store";

export default function ApplicationsPage() {
  const t = useT();
  const { profileId } = useApp();
  const [apps, setApps] = useState<Application[]>([]);
  const [vmap, setVmap] = useState<Map<string, Vacancy>>(new Map());

  useEffect(() => {
    (async () => {
      if (!profileId) return;
      const list = await db.applications.where("candidateId").equals(profileId).toArray();
      setApps(list.sort((a, b) => b.createdAt - a.createdAt));
      const vs = await db.vacancies.toArray();
      setVmap(new Map(vs.map((v) => [v.id, v])));
    })();
  }, [profileId]);

  if (!profileId) return <div className="p-12 text-center">Avval profilingizni yarating.</div>;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-3xl font-bold">{t.nav.applications}</h1>
      <div className="mt-6 space-y-3">
        {apps.length === 0 && <p className="text-ink/60">Hali ariza yo‘q.</p>}
        {apps.map((a) => {
          const v = vmap.get(a.vacancyId);
          return (
            <div key={a.id} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link href={`/jobs/${a.vacancyId}`} className="font-semibold hover:text-orange">
                    {v?.title || "Vakansiya"}
                  </Link>
                  <p className="text-sm text-ink/60">{new Date(a.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`chip ${STATUS_COLORS[a.status] || ""}`}>
                  {t.status[a.status as keyof typeof t.status]}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1 text-xs">
                {a.history.map((h, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/5">
                    {t.status[h.status as keyof typeof t.status]} · {new Date(h.at).toLocaleDateString()}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
