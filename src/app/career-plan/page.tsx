"use client";
import { useEffect, useState } from "react";
import { db, CareerGoal, CareerTask, uid } from "@/lib/db";
import { Plus, Check, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function CareerPlanPage() {
  const [goals, setGoals] = useState<CareerGoal[]>([]);
  const [tasks, setTasks] = useState<CareerTask[]>([]);
  const [title, setTitle] = useState("");
  const [taskText, setTaskText] = useState("");

  const refresh = async () => {
    setGoals(await db.careerGoals.toArray());
    setTasks(await db.careerTasks.toArray());
  };
  useEffect(() => { refresh(); }, []);

  const addGoal = async () => {
    if (!title.trim()) return;
    await db.careerGoals.add({ id: uid(), title, horizonDays: 14, createdAt: Date.now() });
    setTitle(""); refresh(); toast.success("Maqsad qo‘shildi");
  };
  const addTask = async () => {
    if (!taskText.trim()) return;
    await db.careerTasks.add({ id: uid(), title: taskText, done: false });
    setTaskText(""); refresh();
  };
  const toggle = async (t: CareerTask) => { await db.careerTasks.put({ ...t, done: !t.done }); refresh(); };
  const del = async (id: string) => { await db.careerTasks.delete(id); refresh(); };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold">Career Plan</h1>

      <section className="mt-6 card p-5">
        <h2 className="font-display font-semibold mb-3">Maqsadlar</h2>
        <div className="flex gap-2">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Maqsad..." className="input" />
          <button onClick={addGoal} className="btn-primary"><Plus className="h-4 w-4" /></button>
        </div>
        <div className="mt-3 space-y-2">
          {goals.map((g) => (
            <div key={g.id} className="chip">{g.title} · {g.horizonDays} kun</div>
          ))}
        </div>
      </section>

      <section className="mt-6 card p-5">
        <h2 className="font-display font-semibold mb-3">Vazifalar</h2>
        <div className="flex gap-2">
          <input value={taskText} onChange={(e) => setTaskText(e.target.value)} placeholder="Vazifa..." className="input" />
          <button onClick={addTask} className="btn-primary"><Plus className="h-4 w-4" /></button>
        </div>
        <div className="mt-3 space-y-2">
          {tasks.map((t) => (
            <div key={t.id} className="flex items-center gap-2">
              <button onClick={() => toggle(t)}
                className={`h-5 w-5 rounded grid place-items-center border ${t.done ? "bg-orange border-orange text-white" : "border-black/20"}`}>
                {t.done && <Check className="h-3 w-3" />}
              </button>
              <span className={t.done ? "line-through text-ink/50" : ""}>{t.title}</span>
              <button onClick={() => del(t.id)} className="ml-auto text-red-500"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
