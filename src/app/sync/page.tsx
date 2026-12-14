"use client";
import { useState } from "react";
import { syncExternalJobs, fetchHHVacancies, fetchRemoteJobs } from "@/lib/external";
import { db } from "@/lib/db";
import { toast } from "sonner";
import { Download, Globe, RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";

export default function SyncPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ hh: number; remote: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [count, setCount] = useState(0);

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await syncExternalJobs();
      setResult(r);
      const c = await db.vacancies.count();
      setCount(c);
      if (r.total === 0) {
        setError("Hech qanday vakansiya yuklanmadi. Internet yoki API javobini tekshiring.");
      } else {
        toast.success(`${r.total} ta tashqi vakansiya qo‘shildi`);
      }
    } catch (e: any) {
      setError(e.message || "Xato");
      toast.error(e.message || "Xato");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold flex items-center gap-2">
        <Globe className="h-7 w-7 text-orange" /> Tashqi vakansiyalar
      </h1>
      <p className="mt-2 text-ink/60">
        hh.uz (O‘zbekiston) va Remote Jobs API dan real vakansiyalarni yuklab oling.
      </p>

      <div className="mt-6 card p-6">
        <div className="flex items-center gap-3">
          <button onClick={run} disabled={loading} className="btn-primary">
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {loading ? "Yuklanmoqda..." : "Sinxronlash"}
          </button>
          <span className="text-sm text-ink/60">Jami bazada: {count || "—"} ta</span>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && result.total > 0 && (
          <div className="mt-6 space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              hh.uz: <b>{result.hh}</b> ta
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              Remote Jobs: <b>{result.remote}</b> ta
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold">
              <CheckCircle2 className="h-4 w-4 text-orange" />
              Jami: <b>{result.total}</b> ta
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 card p-5 text-sm text-ink/70">
        <h3 className="font-display font-semibold mb-2">Manbalar</h3>
        <ul className="list-disc pl-5 space-y-1">
          <li><b>hh.uz</b> — O‘zbekiston vakansiyalari (api.hh.uz, CORS qo‘llab-quvvatlanadi)</li>
          <li><b>Remote Jobs API</b> — 5 ta job board aggregatsiyasi (kalitsiz, bepul) [citation:10]</li>
          <li>Har bir vakansiya lokal IndexedDB ga saqlanadi</li>
          <li>Takroriy sinxronlashda mavjud ID lar o‘tkazib yuboriladi</li>
        </ul>
      </div>
    </div>
  );
}
