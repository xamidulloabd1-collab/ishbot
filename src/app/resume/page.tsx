"use client";
import { useEffect, useState } from "react";
import { db, Resume, ResumeSection, uid } from "@/lib/db";
import { useApp } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { resumeToPDF } from "@/lib/export";
import { Plus, Trash2, Download, FileText } from "lucide-react";
import { toast } from "sonner";

const TEMPLATES = ["editorial", "minimal", "developer", "creative", "graduate", "corporate", "compact", "ats"];
const SECTIONS: { type: ResumeSection["type"]; title: string }[] = [
  { type: "summary", title: "Xulosa" },
  { type: "experience", title: "Tajriba" },
  { type: "education", title: "Ta’lim" },
  { type: "skills", title: "Mahoratlar" },
  { type: "languages", title: "Tillar" },
  { type: "projects", title: "Loyihalar" },
  { type: "certifications", title: "Sertifikatlar" },
];

export default function ResumePage() {
  const { profileId } = useApp();
  const t = useT();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [active, setActive] = useState<Resume | null>(null);

  useEffect(() => {
    (async () => {
      if (!profileId) return;
      const r = await db.resumes.where("profileId").equals(profileId).toArray();
      setResumes(r);
      setActive(r[0] || null);
    })();
  }, [profileId]);

  const createResume = async () => {
    if (!profileId) return;
    const profile = await db.profiles.get(profileId);
    const resume: Resume = {
      id: uid(), profileId, name: "Yangi rezyume", language: "uz",
      template: "editorial", accent: "#FF6B35",
      sections: SECTIONS.map((s) => ({ id: uid(), type: s.type, title: s.title, items: [] })),
      updatedAt: Date.now(),
    };
    await db.resumes.add(resume);
    setResumes([resume, ...resumes]);
    setActive(resume);
    toast.success("Rezyume yaratildi");
  };

  const save = async () => {
    if (!active) return;
    active.updatedAt = Date.now();
    await db.resumes.put(active);
    toast.success("Saqlandi");
  };

  const addItem = (sec: ResumeSection) => {
    if (!active) return;
    const next = { ...active, sections: active.sections.map((s) =>
      s.id === sec.id ? { ...s, items: [...s.items, { id: uid(), body: "" }] } : s
    )};
    setActive(next);
  };

  const updateItem = (sec: ResumeSection, itemId: string, body: string) => {
    if (!active) return;
    const next = { ...active, sections: active.sections.map((s) =>
      s.id === sec.id ? { ...s, items: s.items.map((it) => it.id === itemId ? { ...it, body } : it) } : s
    )};
    setActive(next);
  };

  const exportPDF = async () => {
    if (!active) return;
    const html = active.sections.map((s) => `<h2>${s.title}</h2>${s.items.map((i) => `<p>${i.body}</p>`).join("")}`).join("");
    await resumeToPDF(html, `${active.name}.pdf`);
    toast.success("PDF eksport qilindi");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">{t.nav.resume}</h1>
        <button onClick={createResume} className="btn-primary"><Plus className="h-4 w-4" />Yangi</button>
      </div>

      {resumes.length === 0 && <p className="mt-6 text-ink/60">Hali rezyume yo‘q. “Yangi” tugmasini bosing.</p>}

      <div className="mt-6 grid lg:grid-cols-[300px_1fr] gap-6">
        <aside className="space-y-2">
          {resumes.map((r) => (
            <button key={r.id} onClick={() => setActive(r)}
              className={`w-full text-left p-3 rounded-xl border ${active?.id === r.id ? "border-orange bg-orange/5" : "border-black/10 dark:border-white/15"}`}>
              <FileText className="h-4 w-4 inline mr-2" />{r.name}
            </button>
          ))}
        </aside>

        {active && (
          <div className="space-y-4">
            <div className="card p-4 grid md:grid-cols-2 gap-3">
              <input value={active.name} onChange={(e) => setActive({ ...active, name: e.target.value })}
                className="input" placeholder="Rezyume nomi" />
              <select value={active.template} onChange={(e) => setActive({ ...active, template: e.target.value })}
                className="input">
                {TEMPLATES.map((t) => <option key={t}>{t}</option>)}
              </select>
              <select value={active.language} onChange={(e) => setActive({ ...active, language: e.target.value as any })}
                className="input">
                <option value="uz">O‘zbekcha</option>
                <option value="ru">Русский</option>
                <option value="en">English</option>
              </select>
              <input type="color" value={active.accent} onChange={(e) => setActive({ ...active, accent: e.target.value })}
                className="input h-11" />
            </div>

            {active.sections.map((sec) => (
              <div key={sec.id} className="card p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display font-semibold">{sec.title}</h3>
                  <button onClick={() => addItem(sec)} className="btn-ghost text-xs"><Plus className="h-3 w-3" />Qo‘shish</button>
                </div>
                <div className="space-y-2">
                  {sec.items.map((it) => (
                    <div key={it.id} className="flex gap-2">
                      <textarea value={it.body || ""} onChange={(e) => updateItem(sec, it.id, e.target.value)}
                        rows={2} className="input" placeholder="Matn kiriting..." />
                      <button onClick={() => setActive({ ...active, sections: active.sections.map((s) =>
                        s.id === sec.id ? { ...s, items: s.items.filter((x) => x.id !== it.id) } : s
                      )})} className="p-2 text-red-500"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex gap-3">
              <button onClick={save} className="btn-primary">{t.common.save}</button>
              <button onClick={exportPDF} className="btn-ghost"><Download className="h-4 w-4" />PDF</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
