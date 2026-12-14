"use client";
import { useState } from "react";
import Papa from "papaparse";
import { db, uid, Vacancy, Company } from "@/lib/db";
import { toast } from "sonner";
import { Upload, FileSpreadsheet } from "lucide-react";

export default function ImportPage() {
  const [preview, setPreview] = useState<any[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [importing, setImporting] = useState(false);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        setHeaders(res.meta.fields || []);
        setPreview(res.data.slice(0, 10));
        toast.success(`${res.data.length} qator o‘qildi`);
      },
      error: (err) => toast.error(err.message),
    });
  };

  const doImport = async () => {
    if (preview.length === 0) return;
    setImporting(true);
    let added = 0;
    for (const row of preview) {
      try {
        const companyName = row.company || row.Company || "Import Company";
        let company = await db.companies.where("name").equals(companyName).first();
        if (!company) {
          company = {
            id: uid(), name: companyName, industry: row.category || "IT",
            description: "", locations: [row.region || "Toshkent shahri"],
            benefits: [], createdAt: Date.now(), updatedAt: Date.now(),
          };
          await db.companies.add(company);
        }
        const vac: Vacancy = {
          id: uid(), companyId: company.id,
          title: row.title || row.Title || "Untitled",
          description: row.description || "",
          category: row.category || "IT",
          industry: row.category || "IT",
          region: row.region || "Toshkent shahri",
          city: row.city || "Toshkent",
          arrangement: (row.arrangement as any) || "onsite",
          employmentType: row.employmentType || "full_time",
          experience: row.experience || "middle",
          salaryMin: row.salaryMin ? Number(row.salaryMin) : undefined,
          salaryMax: row.salaryMax ? Number(row.salaryMax) : undefined,
          currency: row.currency || "UZS",
          salaryPeriod: "month",
          skills: row.skills ? String(row.skills).split(",").map((s: string) => s.trim()) : [],
          responsibilities: [], requirements: [], benefits: [],
          positions: 1, status: "published",
          createdAt: Date.now(), updatedAt: Date.now(),
        };
        await db.vacancies.add(vac);
        added++;
      } catch (e) { console.error(e); }
    }
    setImporting(false);
    toast.success(`${added} ta vakansiya import qilindi`);
    setPreview([]);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold flex items-center gap-2">
        <Upload className="h-7 w-7 text-orange" /> Import Center
      </h1>
      <p className="mt-2 text-ink/60">CSV fayldan vakansiyalarni import qiling.</p>

      <div className="mt-6 card p-6">
        <input type="file" accept=".csv" onChange={onFile}
          className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-orange file:text-white file:font-semibold" />
        {headers.length > 0 && (
          <p className="mt-3 text-xs text-ink/50">Ustunlar: {headers.join(", ")}</p>
        )}
      </div>

      {preview.length > 0 && (
        <div className="mt-6">
          <h2 className="font-display font-semibold mb-2">Ko‘rib chiqish (birinchi 10 qator)</h2>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-black/5 dark:bg-white/5">
                <tr>{headers.map((h) => <th key={h} className="p-2 text-left font-semibold">{h}</th>)}</tr>
              </thead>
              <tbody>
                {preview.map((row, i) => (
                  <tr key={i} className="border-t border-black/5 dark:border-white/10">
                    {headers.map((h) => <td key={h} className="p-2 truncate max-w-[200px]">{String(row[h] ?? "")}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button onClick={doImport} disabled={importing} className="btn-primary mt-4">
            <FileSpreadsheet className="h-4 w-4" /> {importing ? "Import qilinmoqda..." : "Import qilish"}
          </button>
        </div>
      )}
    </div>
  );
}
