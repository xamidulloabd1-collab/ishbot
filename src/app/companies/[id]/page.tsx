"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { db, Company, Vacancy, uid, Favorite } from "@/lib/db";
import { MapPin, Briefcase, Globe, Heart } from "lucide-react";
import { useT } from "@/lib/i18n";
import { toast } from "sonner";

function CompanyDetailContent() {
  const { id } = useParams<{ id: string }>();
  const t = useT();
  const [company, setCompany] = useState<Company | null>(null);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);

  useEffect(() => {
    (async () => {
      if (!id) return;
      setCompany((await db.companies.get(id)) || null);
      const vs = await db.vacancies.where("companyId").equals(id).toArray();
      setVacancies(vs.filter((v) => v.status === "published"));
    })();
  }, [id]);

  const save = async () => {
    if (!company) return;
    const existing = await db.favorites.where({ kind: "company", refId: company.id }).first();
    if (existing) { toast("Allaqachon saqlangan"); return; }
    await db.favorites.add({ id: uid(), kind: "company", refId: company.id, createdAt: Date.now() } as Favorite);
    toast.success("Kompaniya saqlandi");
  };

  if (!company) return <div className="p-12 text-center">Yuklanmoqda...</div>;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="card p-8">
        <div className="flex items-start gap-4">
          <div className="grid h-20 w-20 place-items-center rounded-2xl bg-orange/10 text-orange font-display font-bold text-3xl">
            {company.name[0]}
          </div>
          <div className="flex-1">
            <h1 className="font-display text-3xl font-bold">{company.name}</h1>
            <p className="text-ink/60">{company.industry}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {company.locations.map((l) => <span key={l} className="chip"><MapPin className="h-3 w-3" />{l}</span>)}
              {company.website && (
                <a href={company.website} target="_blank" rel="noopener noreferrer" className="chip">
                  <Globe className="h-3 w-3" />{company.website}
                </a>
              )}
            </div>
          </div>
          <button onClick={save} className="btn-ghost"><Heart className="h-4 w-4" />Saqlash</button>
        </div>

        <section className="mt-6">
          <h2 className="font-display font-semibold">Kompaniya haqida</h2>
          <p className="mt-2 text-ink/80 dark:text-cream/80">{company.description}</p>
        </section>

        {company.benefits.length > 0 && (
          <section className="mt-6">
            <h2 className="font-display font-semibold">Imtiyozlar</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {company.benefits.map((b, i) => <span key={i} className="chip bg-lime/30">{b}</span>)}
            </div>
          </section>
        )}
      </div>

      <section className="mt-8">
        <h2 className="font-display text-xl font-semibold">{t.nav.vacancies} ({vacancies.length})</h2>
        <div className="mt-4 space-y-3">
          {vacancies.length === 0 && <p className="text-ink/60">Hozir aktiv vakansiyalar yo‘q.</p>}
          {vacancies.map((v) => (
            <Link key={v.id} href={`/jobs/${v.id}`} className="card p-4 flex items-center justify-between hover:shadow-lg">
              <div>
                <h3 className="font-semibold">{v.title}</h3>
                <p className="text-sm text-ink/60">{v.region} · {v.arrangement}</p>
              </div>
              <Briefcase className="h-4 w-4 text-orange" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function CompanyDetailPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Yuklanmoqda...</div>}>
      <CompanyDetailContent />
    </Suspense>
  );
}
