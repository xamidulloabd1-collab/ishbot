"use client";
import { useEffect, useState } from "react";
import { db, Notification } from "@/lib/db";
import { Bell, Check } from "lucide-react";
import { toast } from "sonner";

export default function NotificationsPage() {
  const [list, setList] = useState<Notification[]>([]);
  const refresh = async () => setList(await db.notifications.orderBy("createdAt").reverse().toArray());
  useEffect(() => { refresh(); }, []);

  const markRead = async (n: Notification) => { await db.notifications.put({ ...n, read: true }); refresh(); };
  const markAll = async () => {
    for (const n of list) await db.notifications.put({ ...n, read: true });
    refresh(); toast.success("Barchasi o‘qildi");
  };
  const del = async (id: string) => { await db.notifications.delete(id); refresh(); };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold flex items-center gap-2">
          <Bell className="h-6 w-6" /> Bildirishnomalar
        </h1>
        <button onClick={markAll} className="btn-ghost text-xs"><Check className="h-3 w-3" />Hammasini o‘qilgan</button>
      </div>
      <div className="mt-6 space-y-2">
        {list.length === 0 && <p className="text-ink/60">Hozircha bildirishnoma yo‘q.</p>}
        {list.map((n) => (
          <div key={n.id} className={`card p-4 ${!n.read ? "border-orange/50" : ""}`}>
            <div className="flex justify-between items-start gap-2">
              <div>
                <h3 className="font-semibold">{n.title}</h3>
                <p className="text-sm text-ink/70">{n.body}</p>
                <p className="text-xs text-ink/50 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex gap-1">
                {!n.read && <button onClick={() => markRead(n)} className="chip text-xs">O‘qildi</button>}
                <button onClick={() => del(n.id)} className="chip text-xs text-red-600">O‘chirish</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
