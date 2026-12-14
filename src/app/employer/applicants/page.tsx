"use client";
import { useEffect, useState } from "react";
import { db, Application, Vacancy } from "@/lib/db";
import { useApp } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { STATUS_COLORS } from "@/lib/constants";

export default function ApplicantsPage() {
  const { companyId } = useApp();
  const t = useT();
  const [apps, setApps] = useState<Application[]>([]);
  const [vmap, setVmap] = useState<Map<string, Vacancy>>(new Map());

  useEffect(() => {
    (async () => {
      const vlist = await db.vacancies.toArray();
      setVmap(new Map(vlist.map((v) => [v.id, v])));
      const list = await db.applications.toArray();
      setApps(list);
    })();
  }, [companyId]);

  const updateStatus = async (id: string, status: Application["status"]) => {
    const a = await db.applications.get(id);
    if (!a) return;
    a.status = status;
    a.history = [...a.history, { status, at: Date.now() }];
    a.updatedAt = Date.now();
    await db.applications.put(a);
    setApps((prev) => prev.map((x) => x.id === id ? a : x));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-3xl font-bold">{t.nav.applicants}</h1>
      <div className="mt-6 space-y-3">
        {apps.length === 0 && <p className="text-ink/60">Hali nomzodlar yo‘q.</p>}
        {apps.map((a) => {
          const v = vmap.get(a.vacancyId);
          return (
            <div key={a.id} className="card p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold">{a.resumeSnapshot?.name || "Nomzod"}</h3>
                  <p className="text-sm text-ink/60">{v?.title} · {new Date(a.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`chip ${STATUS_COLORS[a.status]}`}>{t.status[a.status as keyof typeof t.status]}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1">
                {(["reviewing","shortlisted","interview_scheduled","offer","rejected"] as Application["status"][]).map((s) => (
                  <button key={s} onClick={() => updateStatus(a.id, s)} className="chip hover:bg-orange hover:text-white">
                    {t.status[s as keyof typeof t.status]}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
