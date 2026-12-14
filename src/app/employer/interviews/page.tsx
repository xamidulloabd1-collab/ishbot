"use client";
import { useEffect, useState } from "react";
import { db, Interview, uid } from "@/lib/db";
import { createInterviewSafe, exportICS } from "@/lib/interview";
import { downloadBlob } from "@/lib/export";
import { toast } from "sonner";

export default function EmployerInterviewsPage() {
  const [list, setList] = useState<Interview[]>([]);
  const [date, setDate] = useState("");
  const [start, setStart] = useState("10:00");
  const [end, setEnd] = useState("11:00");
  const [cand, setCand] = useState("");
  const [interviewer, setInterviewer] = useState("HR Manager");

  const refresh = async () => setList(await db.interviews.toArray());
  useEffect(() => { refresh(); }, []);

  const add = async () => {
    if (!date || !cand) { toast.error("Sana va nomzod kerak"); return; }
    try {
      await createInterviewSafe({
        applicationId: "", candidateId: cand, vacancyId: "", interviewer,
        date, start, end, timezone: "Asia/Tashkent", type: "video", status: "scheduled",
      } as any);
      await refresh();
      toast.success("Suhbat belgilandi");
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const exportIcs = () => {
    const ics = exportICS(list);
    downloadBlob(new Blob([ics], { type: "text/calendar" }), "ishbot-interviews.ics");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-3xl font-bold">Suhbatlar</h1>
      <div className="mt-6 card p-6 grid md:grid-cols-2 gap-3">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input" />
        <input placeholder="Nomzod ID" value={cand} onChange={(e) => setCand(e.target.value)} className="input" />
        <input placeholder="Boshlanish" value={start} onChange={(e) => setStart(e.target.value)} className="input" />
        <input placeholder="Tugash" value={end} onChange={(e) => setEnd(e.target.value)} className="input" />
        <input placeholder="Suhbat oluvchi" value={interviewer} onChange={(e) => setInterviewer(e.target.value)} className="input" />
        <button onClick={add} className="btn-primary">Qo‘shish</button>
      </div>
      <button onClick={exportIcs} className="btn-ghost mt-3">ICS eksport</button>
      <div className="mt-6 space-y-3">
        {list.map((i) => (
          <div key={i.id} className="card p-4">
            <p className="font-semibold">{i.date} · {i.start}–{i.end}</p>
            <p className="text-sm text-ink/60">{i.type} · {i.status}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
