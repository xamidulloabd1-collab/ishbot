"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db, Vacancy } from "@/lib/db";
import { useT } from "@/lib/i18n";
import { Heart } from "lucide-react";

export default function SavedPage() {
  const t = useT();
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  useEffect(() => {
    (async () => {
      const favs = await db.favorites.where("kind").equals("vacancy").toArray();
      const vs = await Promise.all(favs.map((f) => db.vacancies.get(f.refId)));
      setVacancies(vs.filter(Boolean) as Vacancy[]);
    })();
  }, []);
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-3xl font-bold">{t.nav.saved}</h1>
      <div className="mt-6 space-y-3">
        {vacancies.length === 0 && <p className="text-ink/60">Hali saqlangan vakansiya yo‘q.</p>}
        {vacancies.map((v) => (
          <Link key={v.id} href={`/jobs/${v.id}`} className="card p-4 flex items-center justify-between hover:shadow-lg">
            <div>
              <h3 className="font-semibold">{v.title}</h3>
              <p className="text-sm text-ink/60">{v.region} · {v.city}</p>
            </div>
            <Heart className="h-4 w-4 fill-orange text-orange" />
          </Link>
        ))}
      </div>
    </div>
  );
}
