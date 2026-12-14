"use client";
import { useEffect, useState } from "react";
import { db, Interview, Vacancy, Application } from "@/lib/db";
import { useApp } from "@/lib/store";
import { Calendar, Clock, Video, Phone, MapPin, CheckCircle2, Circle } from "lucide-react";
import { exportICS } from "@/lib/interview";
import { downloadBlob } from "@/lib/export";

const PREP_QUESTIONS: Record<string, string[]> = {
  IT: [
    "Oxirgi loyihangiz haqida gapirib bering.",
    "React da state boshqaruvi qanday ishlaydi?",
    "TypeScript da generics nima uchun kerak?",
    "REST API va GraphQL farqi nimada?",
  ],
  Design: [
    "Portfoliongizdagi eng muvaffaqiyatli loyihani tanlang.",
    "Foydalanuvchi tajribasini qanday yaxshilagansiz?",
    "Figma da komponent tizimini qanday tashkil qilasiz?",
  ],
  Sales: [
    "Qiyin mijoz bilan qanday ishlaysiz?",
    "Savdo voronkasini qanday boshqarasiz?",
    "Maqsadli ko‘rsatkichlaringiz qanday edi?",
  ],
};

export default function InterviewsPage() {
  const { profileId } = useApp();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [apps, setApps] = useState<Application[]>([]);
  const [checked, setChecked] = useState<Set<string>>(new Set());

  useEffect(() => {
    (async () => {
      const ivs = await db.interviews.toArray();
      setInterviews(ivs);
      setVacancies(await db.vacancies.toArray());
      if (profileId) {
        setApps(await db.applications.where("candidateId").equals(profileId).toArray());
      }
    })();
  }, [profileId]);

  const vmap = new Map(vacancies.map((v) => [v.id, v]));
  const toggle = (id: string) => {
    const s = new Set(checked);
    s.has(id) ? s.delete(id) : s.add(id);
    setChecked(s);
  };

  const exportAll = () => {
    const ics = exportICS(interviews);
    downloadBlob(new Blob([ics], { type: "text/calendar" }), "ishbot-interviews.ics");
  };

  const typeIcon = (t: string) => {
    if (t === "phone") return <Phone className="h-4 w-4" />;
    if (t === "video") return <Video className="h-4 w-4" />;
    return <MapPin className="h-4 w-4" />;
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">Suhbatlar</h1>
        {interviews.length > 0 && (
          <button onClick={exportAll} className="btn-ghost text-xs">ICS eksport</button>
        )}
      </div>

      {interviews.length === 0 && (
        <div className="mt-6 card p-12 text-center text-ink/60">
          Hozircha suhbat belgilanmagan. Ish beruvchi suhbat tayinlaganda bu yerda ko‘rinadi.
        </div>
      )}

      <div className="mt-6 space-y-4">
        {interviews.map((i) => {
          const v = vmap.get(i.vacancyId);
          const cat = v?.category || "IT";
          const questions = PREP_QUESTIONS[cat] || PREP_QUESTIONS.IT;

          return (
            <div key={i.id} className="card p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold">{v?.title || "Suhbat"}</h2>
                  <div className="mt-2 flex flex-wrap gap-2 text-sm">
                    <span className="chip"><Calendar className="h-3 w-3" />{i.date}</span>
                    <span className="chip"><Clock className="h-3 w-3" />{i.start}–{i.end}</span>
                    <span className="chip">{typeIcon(i.type)}{i.type}</span>
                    <span className={`chip ${i.status === "scheduled" ? "bg-lime/40" : ""}`}>{i.status}</span>
                  </div>
                </div>
              </div>

              {i.meetingUrl && (
                <a href={i.meetingUrl} target="_blank" rel="noopener noreferrer"
                  className="btn-primary mt-4 inline-flex text-xs">
                  <Video className="h-3 w-3" /> Uchrashuvga qo‘shilish
                </a>
              )}

              <div className="mt-6">
                <h3 className="font-display font-semibold mb-3">Tayyorgarlik savollari</h3>
                <div className="space-y-2">
                  {questions.map((q, idx) => {
                    const key = `${i.id}_${idx}`;
                    const on = checked.has(key);
                    return (
                      <button key={key} onClick={() => toggle(key)}
                        className="flex items-start gap-2 text-left w-full p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5">
                        {on ? <CheckCircle2 className="h-4 w-4 text-orange mt-0.5 shrink-0" />
                            : <Circle className="h-4 w-4 text-ink/30 mt-0.5 shrink-0" />}
                        <span className={on ? "line-through text-ink/50" : ""}>{q}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {i.notes && (
                <div className="mt-4 p-3 rounded-xl bg-black/5 dark:bg-white/5 text-sm">
                  <b>Eslatma:</b> {i.notes}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
