"use client";
import { useEffect, useMemo, useState } from "react";
import { db, Application } from "@/lib/db";
import { useT } from "@/lib/i18n";
import { STATUS_COLORS } from "@/lib/constants";
import {
  DndContext, DragEndEvent, useDraggable, useDroppable, PointerSensor, useSensor, useSensors,
} from "@dnd-kit/core";
import { toast } from "sonner";

const STAGES: Application["status"][] = [
  "submitted", "reviewing", "shortlisted", "interview_scheduled", "offer", "accepted", "rejected",
];

function Card({ app }: { app: Application }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id: app.id });
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined;
  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}
      className="card p-3 cursor-grab active:cursor-grabbing">
      <p className="text-sm font-semibold truncate">{app.resumeSnapshot?.name || "Nomzod"}</p>
      <p className="text-xs text-ink/60">{new Date(app.createdAt).toLocaleDateString()}</p>
    </div>
  );
}

function Column({ stage, apps }: { stage: Application["status"]; apps: Application[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const t = useT();
  return (
    <div ref={setNodeRef} className={`rounded-2xl p-3 border ${isOver ? "border-orange bg-orange/5" : "border-black/10 dark:border-white/15"}`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-sm">{t.status[stage as keyof typeof t.status]}</h3>
        <span className={`chip text-[10px] ${STATUS_COLORS[stage]}`}>{apps.length}</span>
      </div>
      <div className="space-y-2 min-h-[60px]">
        {apps.map((a) => <Card key={a.id} app={a} />)}
      </div>
    </div>
  );
}

export default function PipelinePage() {
  const [apps, setApps] = useState<Application[]>([]);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const refresh = async () => setApps(await db.applications.toArray());
  useEffect(() => { refresh(); }, []);

  const grouped = useMemo(() => {
    const m: Record<string, Application[]> = {};
    STAGES.forEach((s) => (m[s] = []));
    apps.forEach((a) => { if (m[a.status]) m[a.status].push(a); });
    return m;
  }, [apps]);

  const onDragEnd = async (e: DragEndEvent) => {
    const appId = e.active.id as string;
    const to = e.over?.id as Application["status"] | undefined;
    if (!to) return;
    const a = apps.find((x) => x.id === appId);
    if (!a || a.status === to) return;
    a.status = to;
    a.history = [...a.history, { status: to, at: Date.now() }];
    a.updatedAt = Date.now();
    await db.applications.put(a);
    await refresh();
    toast.success(`«${to}» ga ko‘chirildi`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold">Recruitment Pipeline</h1>
      <p className="text-sm text-ink/60 mt-1">Arizalarni sudrab boshqaring (drag & drop).</p>
      <div className="mt-6 overflow-x-auto pb-4">
        <DndContext sensors={sensors} onDragEnd={onDragEnd}>
          <div className="flex gap-3 min-w-max">
            {STAGES.map((s) => (
              <div key={s} className="w-[260px]">
                <Column stage={s} apps={grouped[s]} />
              </div>
            ))}
          </div>
        </DndContext>
      </div>
    </div>
  );
}
