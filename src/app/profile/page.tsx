"use client";
import { useEffect, useState } from "react";
import { db, CandidateProfile, uid } from "@/lib/db";
import { useApp } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { REGIONS, SKILLS, CATEGORIES } from "@/lib/constants";
import { toast } from "sonner";

export default function ProfilePage() {
  const { profileId, setProfile, setOnboarded } = useApp();
  const t = useT();
  const [profile, setP] = useState<CandidateProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (profileId) {
        const p = await db.profiles.get(profileId);
        setP(p || null);
      }
      setLoading(false);
    })();
  }, [profileId]);

  const create = async () => {
    const p: CandidateProfile = {
      id: uid(), name: "", headline: "", city: "Toshkent", region: "Toshkent shahri",
      summary: "", skills: [], interests: [],
      preferredArrangement: "remote", preferredType: "full_time",
      createdAt: Date.now(),
    };
    await db.profiles.add(p);
    setProfile(p.id);
    setOnboarded("seeker", true);
    setP(p);
  };

  const save = async () => {
    if (!profile) return;
    await db.profiles.put(profile);
    toast.success("Profil saqlandi");
  };

  if (loading) return <div className="p-12 text-center">Yuklanmoqda...</div>;
  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-bold">{t.onboarding.seekerTitle}</h1>
        <p className="mt-2 text-ink/60">Profil yarating va ish qidirishni boshlang.</p>
        <button onClick={create} className="btn-primary mt-6">{t.common.create}</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-3xl font-bold">{t.nav.profile}</h1>
      <div className="mt-6 space-y-4">
        <div className="card p-6 space-y-4">
          <div>
            <label className="text-xs font-semibold">Ism</label>
            <input value={profile.name} onChange={(e) => setP({ ...profile, name: e.target.value })} className="input mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold">Lavozim (headline)</label>
            <input value={profile.headline} onChange={(e) => setP({ ...profile, headline: e.target.value })} className="input mt-1" />
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold">Hudud</label>
              <select value={profile.region} onChange={(e) => setP({ ...profile, region: e.target.value })} className="input mt-1">
                {REGIONS.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold">Shahar</label>
              <input value={profile.city} onChange={(e) => setP({ ...profile, city: e.target.value })} className="input mt-1" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold">Xulosa</label>
            <textarea value={profile.summary} onChange={(e) => setP({ ...profile, summary: e.target.value })}
              rows={3} className="input mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold">Mahoratlar</label>
            <div className="flex flex-wrap gap-1 mt-2">
              {SKILLS.map((s) => {
                const on = profile.skills.includes(s);
                return (
                  <button key={s} onClick={() => {
                    const skills = on ? profile.skills.filter((x) => x !== s) : [...profile.skills, s];
                    setP({ ...profile, skills });
                  }} className={`chip ${on ? "bg-orange text-white border-orange" : ""}`}>{s}</button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold">Qiziqqan sohalar</label>
            <div className="flex flex-wrap gap-1 mt-2">
              {CATEGORIES.map((c) => {
                const on = profile.interests.includes(c);
                return (
                  <button key={c} onClick={() => {
                    const interests = on ? profile.interests.filter((x) => x !== c) : [...profile.interests, c];
                    setP({ ...profile, interests });
                  }} className={`chip ${on ? "bg-ink text-cream border-ink" : ""}`}>{c}</button>
                );
              })}
            </div>
          </div>
        </div>
        <button onClick={save} className="btn-primary">{t.common.save}</button>
      </div>
    </div>
  );
}
