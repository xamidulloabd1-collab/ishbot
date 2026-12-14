"use client";
import { useEffect, useState } from "react";
import { db, Application, Interview, Vacancy } from "@/lib/db";
import { useT } from "@/lib/i18n";
import { downloadBlob, applicationsToCSV, interviewsToXLSX } from "@/lib/export";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Download, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";

const COLORS = ["#FF6B35", "#17211B", "#DDF2B4", "#8B5CF6", "#EC4899", "#10B981"];

export default function ReportsPage() {
  const t = useT();
  const [apps, setApps] = useState<Application[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);

  useEffect(() => {
    (async () => {
      setApps(await db.applications.toArray());
      setInterviews(await db.interviews.toArray());
      setVacancies(await db.vacancies.toArray());
    })();
  }, []);

  const byStatus = Object.entries(apps.reduce<Record<string, number>>((m, a) => {
    m[a.status] = (m[a.status] || 0) + 1;
    return m;
  }, {})).map(([name, value]) => ({ name, value }));

  const byVacancy = vacancies.slice(0, 6).map((v) => ({
    name: v.title.slice(0, 12),
    count: apps.filter((a) => a.vacancyId === v.id).length,
  }));

  const exportCSV = () => {
    const csv = applicationsToCSV(apps);
    downloadBlob(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }), "applications.csv");
    toast.success("CSV tayyor");
  };

  const exportXLSX = async () => {
    const blob = await interviewsToXLSX(interviews);
    downloadBlob(blob, "interviews.xlsx");
    toast.success("XLSX tayyor");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold">{t.nav.reports}</h1>

      <div className="mt-6 grid md:grid-cols-2 gap-4">
        <div className="card p-6">
          <h2 className="font-display font-semibold mb-3">Arizalar holati</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={byStatus} dataKey="value" nameKey="name" outerRadius={100} label>
                {byStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-6">
          <h2 className="font-display font-semibold mb-3">Vakansiyalar bo‘yicha</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byVacancy}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#FF6B35" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6 flex gap-3">
        <button onClick={exportCSV} className="btn-ghost">
          <Download className="h-4 w-4" /> CSV eksport
        </button>
        <button onClick={exportXLSX} className="btn-ghost">
          <FileSpreadsheet className="h-4 w-4" /> XLSX eksport
        </button>
      </div>
    </div>
  );
}
