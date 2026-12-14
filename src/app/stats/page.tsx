"use client";
import { useEffect, useState } from "react";
import { db, Application, Interview, Vacancy, Favorite } from "@/lib/db";
import { useApp } from "@/lib/store";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Heart, Briefcase, Calendar, CheckCircle2, XCircle } from "lucide-react";

export default function StatsPage() {
  const { profileId } = useApp();
  const [apps, setApps] = useState<Application[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [saved, setSaved] = useState<number>(0);

  useEffect(() => {
    (async () => {
      if (profileId) {
        setApps(await db.applications.where("candidateId").equals(profileId).toArray());
      }
      setInterviews(await db.interviews.toArray());
      setSaved(await db.favorites.where("kind").equals("vacancy").count());
    })();
  }, [profileId]);

  const stats = [
    { label: "Saqlangan", value: saved, icon: Heart },
    { label: "Arizalar", value: apps.length, icon: Briefcase },
    { label: "Suhbatlar", value: interviews.length, icon: Calendar },
    { label: "Qabul qilingan", value: apps.filter((a) => a.status === "accepted").length, icon: CheckCircle2 },
    { label: "Rad etilgan", value: apps.filter((a) => a.status === "rejected").length, icon: XCircle },
  ];

  const byStatus = Object.entries(apps.reduce<Record<string, number>>((m, a) => {
    m[a.status] = (m[a.status] || 0) + 1; return m;
  }, {})).map(([name, value]) => ({ name, value }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold">Statistika</h1>
      <div className="mt-6 grid md:grid-cols-5 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-4">
            <s.icon className="h-5 w-5 text-orange mb-2" />
            <p className="text-2xl font-display font-bold">{s.value}</p>
            <p className="text-xs text-ink/60">{s.label}</p>
          </div>
        ))}
      </div>

      {byStatus.length > 0 && (
        <div className="mt-8 card p-6">
          <h2 className="font-display font-semibold mb-3">Arizalar holati</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byStatus}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#FF6B35" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
