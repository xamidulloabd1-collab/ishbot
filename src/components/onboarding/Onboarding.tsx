"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { db, uid, CandidateProfile, Company } from "@/lib/db";
import { useApp } from "@/lib/store";
import { CATEGORIES, SKILLS, REGIONS, ARRANGEMENTS } from "@/lib/constants";
import { X, ArrowRight, ArrowLeft } from "lucide-react";
import { useT } from "@/lib/i18n";

export function Onboarding() {
  const { mode, onboardedSeeker, onboardedEmployer, profileId } = useApp();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (mode === "seeker" && !onboardedSeeker && !profileId) setOpen(true);
    else if (mode === "employer" && !onboardedEmployer) setOpen(true);
    else setOpen(false);
  }, [mode, onboardedSeeker, onboardedEmployer, profileId]);

  if (!open) return null;
  if (mode === "seeker") return <SeekerWizard onDone={() => setOpen(false)} />;
  return <EmployerWizard onDone={() => setOpen(false)} />;
}

function SeekerWizard({ onDone }: { onDone: () => void }) {
  const t = useT();
  const router = useRouter();
  const { setProfile, setOnboarded } = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [region, setRegion] = useState("Toshkent shahri");
  const [arrangement, setArrangement] = useState("remote");

  const finish = async () => {
    const p: CandidateProfile = {
      id: uid(), name: name || "Foydalanuvchi", headline: "", city: region, region,
      summary: "", skills, interests, preferredArrangement: arrangement,
      preferredType: "full_time", createdAt: Date.now(),
    };
    await db.profiles.add(p);
    setProfile(p.id);
    setOnboarded("seeker", true);
    onDone();
    router.push("/discover");
  };

  const skip = () => {
    setOnboarded("seeker", true);
    onDone();
    router.push("/discover");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4">
      <div className="bg-white dark:bg-[#232A25] rounded-3xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <span className="chip">{step + 1} / 4</span>
          <button onClick={skip}><X className="h-4 w-4" /></button>
        </div>

        {step === 0 && (
          <div>
            <h2 className="font-display text-2xl font-bold">{t.onboarding.seekerTitle}</h2>
            <p className="text-sm text-ink/60 mt-1">Asosiy ma’lumotlarni kiriting.</p>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ismingiz" className="input mt-4" />
            <select value={region} onChange={(e) => setRegion(e.target.value)} className="input mt-3">
              {REGIONS.map((r) => <option key={r}>{r}</option>)}
            </select>
            <select value={arrangement} onChange={(e) => setArrangement(e.target.value)} className="input mt-3">
              {ARRANGEMENTS.map((a) => <option key={a}>{a}</option>)}
            </select>
          </div>
        )}
        {step === 1 && (
          <div>
            <h2 className="font-display text-2xl font-bold">{t.onboarding.skills}</h2>
            <div className="flex flex-wrap gap-1 mt-4">
              {SKILLS.map((s) => {
                const on = skills.includes(s);
                return <button key={s} onClick={() => setSkills(on ? skills.filter((x) => x !== s) : [...skills, s])}
                  className={`chip ${on ? "bg-orange text-white border-orange" : ""}`}>{s}</button>;
              })}
            </div>
          </div>
        )}
        {step === 2 && (
          <div>
            <h2 className="font-display text-2xl font-bold">{t.onboarding.interests}</h2>
            <div className="flex flex-wrap gap-1 mt-4">
              {CATEGORIES.map((c) => {
                const on = interests.includes(c);
                return <button key={c} onClick={() => setInterests(on ? interests.filter((x) => x !== c) : [...interests, c])}
                  className={`chip ${on ? "bg-ink text-cream" : ""}`}>{c}</button>;
              })}
            </div>
          </div>
        )}
        {step === 3 && (
          <div>
            <h2 className="font-display text-2xl font-bold">Tayyormisiz?</h2>
            <p className="text-sm text-ink/60 mt-2">Profil yaratiladi va siz Discover sahifasiga o‘tasiz.</p>
            <div className="mt-4 space-y-2 text-sm">
              <p><b>Ism:</b> {name || "—"}</p>
              <p><b>Hudud:</b> {region}</p>
              <p><b>Mahoratlar:</b> {skills.join(", ") || "—"}</p>
              <p><b>Qiziqishlar:</b> {interests.join(", ") || "—"}</p>
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-between">
          <button onClick={() => step > 0 ? setStep(step - 1) : skip()} className="btn-ghost">
            <ArrowLeft className="h-4 w-4" /> {step === 0 ? t.common.skip : t.common.back}
          </button>
          {step < 3
            ? <button onClick={() => setStep(step + 1)} className="btn-primary">{t.common.next} <ArrowRight className="h-4 w-4" /></button>
            : <button onClick={finish} className="btn-primary">{t.onboarding.finish}</button>}
        </div>
      </div>
    </div>
  );
}

function EmployerWizard({ onDone }: { onDone: () => void }) {
  const t = useT();
  const router = useRouter();
  const { setCompany, setOnboarded } = useApp();
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("IT");
  const [desc, setDesc] = useState("");

  const finish = async () => {
    if (!name.trim()) return;
    const c: Company = {
      id: uid(), name, industry, description: desc, locations: ["Toshkent shahri"],
      benefits: [], createdAt: Date.now(), updatedAt: Date.now(),
    };
    await db.companies.add(c);
    setCompany(c.id);
    setOnboarded("employer", true);
    onDone();
    router.push("/employer");
  };

  const skip = () => {
    setOnboarded("employer", true);
    onDone();
    router.push("/employer");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4">
      <div className="bg-white dark:bg-[#232A25] rounded-3xl max-w-lg w-full p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <span className="chip">1 / 1</span>
          <button onClick={skip}><X className="h-4 w-4" /></button>
        </div>
        <h2 className="font-display text-2xl font-bold">{t.onboarding.employerTitle}</h2>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.onboarding.companyName} className="input mt-4" />
        <select value={industry} onChange={(e) => setIndustry(e.target.value)} className="input mt-3">
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder={t.onboarding.description} rows={3} className="input mt-3" />
        <div className="mt-6 flex justify-between">
          <button onClick={skip} className="btn-ghost">{t.common.skip}</button>
          <button onClick={finish} disabled={!name.trim()} className="btn-primary">{t.onboarding.finish}</button>
        </div>
      </div>
    </div>
  );
}
