"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { db, Vacancy, Company, uid } from "@/lib/db";
import { useApp } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { MapPin, Briefcase, Clock, Building2, ArrowLeft, Send } from "lucide-react";
import { toast } from "sonner";

function JobDetailContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const t = useT();
  const { profileId } = useApp();
  const [vac, setVac] = useState<Vacancy | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    (async () => {
      if (!id) return;
      const v = await db.vacancies.get(id);
      setVac(v || null);
      if (v) setCompany((await db.companies.get(v.companyId)) || null);
    })();
  }, [id]);

  const apply = async () => {
    if (!vac || !profileId) {
      toast.error("Avval profilingizni yarating");
      return;
    }
    if (vac.status !== "published") {
      toast.error("Bu vakansiya yopilgan");
      return;
    }
    const existing = await db.applications.where({ vacancyId: vac.id, candidateId: profileId }).first();
    if (existing) {
      toast.error("Siz allaqachon ariza bergansiz");
      return;
    }
    const resume = await db.resumes.where("profileId").equals(profileId).first();
    if (!resume) {
      toast.error("Rezyume yarating");
      router.push("/resume");
      return;
    }
    await db.applications.add({
      id: uid(), vacancyId: vac.id, companyId: vac.companyId, candidateId: profileId,
      resumeSnapshot: resume, status: "submitted",
      history: [{ status: "submitted", at: Date.now() }],
      createdAt: Date.now(), updatedAt: Date.now(),
    });
    await db.notifications.add({
      id: uid(), title: "Ariza yuborildi",
      body: `${vac.title} uchun ariza lokal saqlandi`,
      kind: "application", refId: vac.id, read: false, createdAt: Date.now(),
    });
    setApplied(true);
    toast.success("Ariza yuborildi (lokal)");
  };

  if (!vac) return <div className="p-12 text-center">Yuklanmoqda...</div>;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => router.back()} className="btn-ghost mb-4">
        <ArrowLeft className="h-4 w-4" /> {t.common.back}
      </button>

      <article className="card p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold">{vac.title}</h1>
            <Link href={`/companies/${vac.companyId}`} className="mt-1 inline-flex items-center gap-2 text-orange hover:underline">
              <Building2 className="h-4 w-4" /> {company?.name}
            </Link>
          </div>
          <button onClick={apply} disabled={applied} className="btn-primary">
            <Send className="h-4 w-4" /> {applied ? "Yuborilgan" : t.common.apply}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="chip"><MapPin className="h-3 w-3" />{vac.region} · {vac.city}</span>
          <span className="chip"><Briefcase className="h-3 w-3" />{t.filters[vac.arrangement as keyof typeof t.filters]}</span>
          <span className="chip">{vac.experience}</span>
          {vac.salaryMin && <span className="chip bg-lime/30">{vac.salaryMin.toLocaleString()}–{vac.salaryMax?.toLocaleString()} {vac.currency}</span>}
        </div>

        <section className="mt-8">
          <h2 className="font-display text-lg font-semibold">Tavsif</h2>
          <p className="mt-2 text-ink/80 dark:text-cream/80">{vac.description}</p>
        </section>

        {vac.responsibilities.length > 0 && (
          <section className="mt-6">
            <h2 className="font-display text-lg font-semibold">Vazifalar</h2>
            <ul className="mt-2 list-disc pl-5 space-y-1">
              {vac.responsibilities.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </section>
        )}

        {vac.skills.length > 0 && (
          <section className="mt-6">
            <h2 className="font-display text-lg font-semibold">Kerakli mahoratlar</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {vac.skills.map((s) => <span key={s} className="chip bg-orange/10 border-orange/30">{s}</span>)}
            </div>
          </section>
        )}

        {vac.benefits.length > 0 && (
          <section className="mt-6">
            <h2 className="font-display text-lg font-semibold">Imtiyozlar</h2>
            <ul className="mt-2 list-disc pl-5 space-y-1">
              {vac.benefits.map((b, i) => <li key={i}>{b}</li>)}
            </ul>
          </section>
        )}

        <div className="mt-8 pt-6 border-t border-black/5 dark:border-white/10 text-sm text-ink/60">
          <Clock className="inline h-4 w-4 mr-1" />
          E’lon qilingan: {new Date(vac.createdAt).toLocaleDateString()}
        </div>
      </article>
    </div>
  );
}

export default function JobDetailPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Yuklanmoqda...</div>}>
      <JobDetailContent />
    </Suspense>
  );
}
