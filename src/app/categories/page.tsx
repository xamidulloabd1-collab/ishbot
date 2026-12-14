"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db, Vacancy } from "@/lib/db";
import { CATEGORIES } from "@/lib/constants";
import { Briefcase } from "lucide-react";

export default function CategoriesPage() {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    (async () => {
      const vs = await db.vacancies.toArray();
      const m: Record<string, number> = {};
      vs.filter((v) => v.status === "published").forEach((v) => {
        m[v.category] = (m[v.category] || 0) + 1;
      });
      setCounts(m);
    })();
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold">Kasb kategoriyalari</h1>
      <div className="mt-6 grid md:grid-cols-3 lg:grid-cols-4 gap-4">
        {CATEGORIES.map((c) => (
          <Link key={c} href={`/discover?category=${encodeURIComponent(c)}`}
            className="card p-5 hover:shadow-lg transition group">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange/10 text-orange">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display font-semibold group-hover:text-orange">{c}</h3>
                <p className="text-xs text-ink/60">{counts[c] || 0} ta vakansiya</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
