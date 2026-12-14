"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { db, Company, Vacancy } from "@/lib/db";
import { useT } from "@/lib/i18n";
import { Building2, MapPin, Briefcase } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";

export default function CompaniesPage() {
  const t = useT();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [q, setQ] = useState("");
  const [industry, setIndustry] = useState("");

  useEffect(() => {
    (async () => {
      setCompanies(await db.companies.toArray());
      setVacancies(await db.vacancies.toArray());
    })();
  }, []);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    vacancies.filter((v) => v.status === "published").forEach((v) =>
      m.set(v.companyId, (m.get(v.companyId) || 0) + 1));
    return m;
  }, [vacancies]);

  const filtered = companies.filter((c) => {
    if (industry && c.industry !== industry) return false;
    if (q && !c.name.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-3xl font-bold">{t.nav.companies}</h1>
      <div className="mt-6 flex flex-col md:flex-row gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kompaniya nomi..." className="input max-w-sm" />
        <select value={industry} onChange={(e) => setIndustry(e.target.value)} className="input max-w-xs">
          <option value="">Barcha sohalar</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="mt-6 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c) => (
          <Link key={c.id} href={`/companies/${c.id}`} className="card p-5 hover:shadow-lg transition">
            <div className="flex items-start gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-orange/10 text-orange font-display font-bold">
                {c.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-display font-semibold truncate">{c.name}</h3>
                <p className="text-sm text-ink/60">{c.industry}</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-ink/70 dark:text-cream/70 line-clamp-2">{c.description}</p>
            <div className="mt-3 flex flex-wrap gap-1 text-xs">
              <span className="chip"><Briefcase className="h-3 w-3" />{counts.get(c.id) || 0} vakansiya</span>
              {c.locations[0] && <span className="chip"><MapPin className="h-3 w-3" />{c.locations[0]}</span>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
