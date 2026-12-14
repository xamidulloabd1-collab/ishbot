"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { db, Application, Vacancy, Company, Interview } from "@/lib/db";
import { useT } from "@/lib/i18n";
import { STATUS_COLORS } from "@/lib/constants";
import { ArrowLeft, Calendar, Building2 } from "lucide-react";

function ApplicationDetailContent() {
  const { id } = useParams<{ id: string }>();
  const t = useT();
  const [app, setApp] = useState<Application | null>(null);
  const [vac, setVac] = useState<Vacancy | null>(null);
  const [co, setCo] = useState<Company | null>(null);
  const [interviews, setInterviews] = useState<Interview[]>([]);

  useEffect(() => {
    (async () => {
      if (!id) return;
      const a = await db.applications.get(id);
      setApp(a || null);
      if (a) {
        setVac((await db.vacancies.get(a.vacancyId)) || null);
        setCo((await db.companies.get(a.companyId)) || null);
        setInterviews(await db.interviews.where("applicationId").equals(id).toArray());
      }
    })();
  }, [id]);

  if (!app) return <div className="p-12 text-center">Yuklanmoqda...</div>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/applications" className="btn-ghost mb-4 inline-flex">
        <ArrowLeft className="h-4 w-4" /> {t.common.back}
      </Link>
      <div className="card p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold">{vac?.title}</h1>
            <p className="text-ink/60 inline-flex items-center gap-1 mt-1">
              <Building2 className="h-4 w-4" /> {co?.name}
            </p>
          </div>
          <span className={`chip ${STATUS_COLORS[app.status]}`}>
            {t.status[app.status as keyof typeof t.status]}
          </span>
        </div>

        <h2 className="font-display font-semibold mt-8 mb-3">Ariza bosqichlari</h2>
        <div className="space-y-2">
          {app.history.map((h, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="h-3 w-3 rounded-full bg-orange" />
              <div className="flex-1 border-l-2 border-orange/30 pl-3 py-1">
                <p className="text-sm font-medium">{t.status[h.status as keyof typeof t.status]}</p>
                <p className="text-xs text-ink/50">{new Date(h.at).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>

        {interviews.length > 0 && (
          <>
            <h2 className="font-display font-semibold mt-8 mb-3">Suhbatlar</h2>
            <div className="space-y-2">
              {interviews.map((i) => (
                <div key={i.id} className="chip"><Calendar className="h-3 w-3" />{i.date} · {i.start}–{i.end}</div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function ApplicationDetailPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Yuklanmoqda...</div>}>
      <ApplicationDetailContent />
    </Suspense>
  );
}
