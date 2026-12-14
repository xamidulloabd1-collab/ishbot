"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db, Vacancy } from "@/lib/db";
import { useApp } from "@/lib/store";
import { Plus } from "lucide-react";

export default function EmployerVacanciesPage() {
  const { companyId } = useApp();
  const [vs, setVs] = useState<Vacancy[]>([]);
  useEffect(() => {
    (async () => {
      if (companyId) setVs(await db.vacancies.where("companyId").equals(companyId).toArray());
    })();
  }, [companyId]);
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between">
        <h1 className="font-display text-3xl font-bold">Vakansiyalar</h1>
        <Link href="/employer/vacancies/new" className="btn-primary"><Plus className="h-4 w-4" />Yangi</Link>
      </div>
      <div className="mt-6 space-y-3">
        {vs.map((v) => (
          <div key={v.id} className="card p-4">
            <h3 className="font-semibold">{v.title}</h3>
            <p className="text-sm text-ink/60">{v.region} · {v.status}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
