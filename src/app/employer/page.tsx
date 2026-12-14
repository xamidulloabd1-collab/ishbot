"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db, Company, Vacancy } from "@/lib/db";
import { useApp } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { Plus, Building2, Briefcase, Users, Calendar } from "lucide-react";

export default function EmployerHome() {
  const { companyId, setCompany } = useApp();
  const t = useT();
  const [company, setC] = useState<Company | null>(null);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);

  useEffect(() => {
    (async () => {
      if (companyId) {
        setC((await db.companies.get(companyId)) || null);
        setVacancies(await db.vacancies.where("companyId").equals(companyId).toArray());
      }
    })();
  }, [companyId]);

  if (!company) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Building2 className="h-12 w-12 mx-auto text-orange mb-4" />
        <h1 className="font-display text-3xl font-bold">{t.onboarding.employerTitle}</h1>
        <p className="mt-2 text-ink/60">Kompaniya yarating va vakansiya joylashtiring.</p>
        <Link href="/employer/vacancies/new" className="btn-primary mt-6 inline-flex">
          <Plus className="h-4 w-4" /> Yangi vakansiya
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-3xl font-bold">{company.name}</h1>
      <p className="text-ink/60 mt-1">{company.industry}</p>

      <div className="mt-6 grid md:grid-cols-4 gap-4">
        <div className="card p-5">
          <Briefcase className="h-5 w-5 text-orange mb-2" />
          <p className="text-2xl font-display font-bold">{vacancies.length}</p>
          <p className="text-sm text-ink/60">Vakansiyalar</p>
        </div>
        <div className="card p-5">
          <Users className="h-5 w-5 text-orange mb-2" />
          <p className="text-2xl font-display font-bold">0</p>
          <p className="text-sm text-ink/60">Nomzodlar</p>
        </div>
        <div className="card p-5">
          <Calendar className="h-5 w-5 text-orange mb-2" />
          <p className="text-2xl font-display font-bold">0</p>
          <p className="text-sm text-ink/60">Suhbatlar</p>
        </div>
        <div className="card p-5">
          <Building2 className="h-5 w-5 text-orange mb-2" />
          <p className="text-2xl font-display font-bold">Aktiv</p>
          <p className="text-sm text-ink/60">Holat</p>
        </div>
      </div>

      <div className="mt-8">
        <div className="flex justify-between items-center">
          <h2 className="font-display text-xl font-semibold">{t.nav.vacancies}</h2>
          <Link href="/employer/vacancies/new" className="btn-primary"><Plus className="h-4 w-4" />Yangi</Link>
        </div>
        <div className="mt-4 space-y-3">
          {vacancies.map((v) => (
            <div key={v.id} className="card p-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold">{v.title}</h3>
                <p className="text-sm text-ink/60">{v.region} · {v.status}</p>
              </div>
              <Link href={`/jobs/${v.id}`} className="btn-ghost text-xs">Ko‘rish</Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
