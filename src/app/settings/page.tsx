"use client";
import { useRef, useState } from "react";
import { useApp } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { db } from "@/lib/db";
import { downloadBlob, backupJSON } from "@/lib/export";
import { toast } from "sonner";
import { Upload, Download, Trash2, RotateCcw } from "lucide-react";

export default function SettingsPage() {
  const { lang, setLang, theme, setTheme, reset } = useApp();
  const t = useT();
  const fileRef = useRef<HTMLInputElement>(null);
  const [restoring, setRestoring] = useState(false);

  const doBackup = async () => {
    const data = {
      schema: 1, exportedAt: Date.now(),
      profiles: await db.profiles.toArray(),
      companies: await db.companies.toArray(),
      vacancies: await db.vacancies.toArray(),
      resumes: await db.resumes.toArray(),
      applications: await db.applications.toArray(),
      interviews: await db.interviews.toArray(),
      favorites: await db.favorites.toArray(),
      notifications: await db.notifications.toArray(),
    };
    downloadBlob(backupJSON(data), `ishbot-backup-${Date.now()}.json`);
    toast.success("Backup yuklab olindi");
  };

  const doRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRestoring(true);
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!data.schema) throw new Error("Noto‘g‘ri backup formati");
      for (const [table, rows] of Object.entries(data)) {
        if (table === "schema" || table === "exportedAt") continue;
        const tbl = (db as any)[table];
        if (tbl && Array.isArray(rows)) {
          await tbl.clear();
          await tbl.bulkAdd(rows);
        }
      }
      toast.success("Backup tiklandi. Sahifani yangilang.");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setRestoring(false);
    }
  };

  const clearAll = async () => {
    if (!confirm("Barcha lokal ma’lumotlar o‘chiriladi. Davom etamizmi?")) return;
    await Promise.all([
      db.profiles.clear(), db.companies.clear(), db.vacancies.clear(),
      db.resumes.clear(), db.applications.clear(), db.interviews.clear(),
      db.favorites.clear(), db.notifications.clear(), db.botSessions.clear(),
    ]);
    reset();
    toast.success("Tozalandi");
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold">{t.nav.settings}</h1>
      <div className="mt-6 card p-6 space-y-6">
        <div>
          <label className="text-xs font-semibold">Til</label>
          <div className="flex gap-2 mt-2">
            {(["uz", "ru", "en"] as const).map((l) => (
              <button key={l} onClick={() => setLang(l)}
                className={`chip ${lang === l ? "bg-ink text-cream" : ""}`}>{l.toUpperCase()}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold">Mavzu</label>
          <div className="flex gap-2 mt-2">
            {(["light", "dark", "system"] as const).map((th) => (
              <button key={th} onClick={() => setTheme(th)}
                className={`chip ${theme === th ? "bg-ink text-cream" : ""}`}>{th}</button>
            ))}
          </div>
        </div>

        <div className="border-t border-black/5 dark:border-white/10 pt-4">
          <h3 className="font-display font-semibold mb-3">Backup va Restore</h3>
          <div className="flex flex-wrap gap-2">
            <button onClick={doBackup} className="btn-ghost"><Download className="h-4 w-4" />Backup yuklab olish</button>
            <button onClick={() => fileRef.current?.click()} disabled={restoring} className="btn-ghost">
              <Upload className="h-4 w-4" />{restoring ? "Tiklanmoqda..." : "Backup tiklash"}
            </button>
            <input ref={fileRef} type="file" accept=".json" onChange={doRestore} className="hidden" />
          </div>
        </div>

        <div className="border-t border-black/5 dark:border-white/10 pt-4">
          <button onClick={clearAll} className="btn-ghost text-red-600">
            <Trash2 className="h-4 w-4" /> Barcha ma’lumotlarni tozalash
          </button>
        </div>
      </div>
    </div>
  );
}
