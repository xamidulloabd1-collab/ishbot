"use client";
import { useEffect, useState } from "react";
import { db, Company, uid } from "@/lib/db";
import { useApp } from "@/lib/store";
import { CATEGORIES, REGIONS } from "@/lib/constants";
import { toast } from "sonner";

export default function CompanyProfilePage() {
  const { companyId, setCompany: setActiveCompany } = useApp();
  const [company, setCompanyState] = useState<Company | null>(null);

  useEffect(() => {
    (async () => {
      if (companyId) setCompanyState((await db.companies.get(companyId)) || null);
    })();
  }, [companyId]);

  const create = async () => {
    const c: Company = {
      id: uid(), name: "Yangi kompaniya", industry: "IT", description: "",
      locations: ["Toshkent shahri"], benefits: [],
      createdAt: Date.now(), updatedAt: Date.now(),
    };
    await db.companies.add(c);
    setActiveCompany(c.id);
    setCompanyState(c);
    toast.success("Kompaniya yaratildi");
  };

  const save = async () => {
    if (!company) return;
    company.updatedAt = Date.now();
    await db.companies.put(company);
    toast.success("Saqlandi");
  };

  if (!company) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-bold">Kompaniya profili</h1>
        <p className="mt-2 text-ink/60">Hali kompaniya yaratilmagan.</p>
        <button onClick={create} className="btn-primary mt-6">Kompaniya yaratish</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold">Kompaniya profili</h1>
      <div className="mt-6 card p-6 space-y-4">
        <div>
          <label className="text-xs font-semibold">Nomi</label>
          <input value={company.name} onChange={(e) => setCompanyState({ ...company, name: e.target.value })} className="input mt-1" />
        </div>
        <div>
          <label className="text-xs font-semibold">Soha</label>
          <select value={company.industry} onChange={(e) => setCompanyState({ ...company, industry: e.target.value })} className="input mt-1">
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold">Tavsif</label>
          <textarea value={company.description} onChange={(e) => setCompanyState({ ...company, description: e.target.value })} rows={4} className="input mt-1" />
        </div>
        <div>
          <label className="text-xs font-semibold">Hududlar</label>
          <div className="flex flex-wrap gap-1 mt-1">
            {REGIONS.slice(0, 6).map((r) => {
              const on = company.locations.includes(r);
              return (
                <button key={r} onClick={() => setCompanyState({ ...company,
                  locations: on ? company.locations.filter((x) => x !== r) : [...company.locations, r] })}
                  className={`chip ${on ? "bg-ink text-cream" : ""}`}>{r}</button>
              );
            })}
          </div>
        </div>
        <button onClick={save} className="btn-primary">Saqlash</button>
      </div>
    </div>
  );
}
