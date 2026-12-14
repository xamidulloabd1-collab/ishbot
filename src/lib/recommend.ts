import { Vacancy, CandidateProfile } from "./db";

export interface RecommendationReason { vacancyId: string; reasons: string[]; score: number; }

const WEIGHTS = { skill: 0.45, category: 0.20, arrangement: 0.15, location: 0.10, type: 0.10 };

export function recommendVacancies(
  profile: CandidateProfile | null,
  vacancies: Vacancy[]
): RecommendationReason[] {
  if (!profile) return vacancies.map((v) => ({ vacancyId: v.id, reasons: [], score: 0 }));
  const pSkills = new Set(profile.skills.map((s) => s.toLowerCase()));

  return vacancies
    .filter((v) => v.status === "published")
    .map((v) => {
      const reasons: string[] = [];
      let score = 0;

      const overlap = v.skills.filter((s) => pSkills.has(s.toLowerCase()));
      if (overlap.length) {
        score += WEIGHTS.skill * Math.min(1, overlap.length / Math.max(1, v.skills.length));
        overlap.slice(0, 2).forEach((s) => reasons.push(`Sizning «${s}» mahoratingizga mos`));
      }
      if (profile.interests.includes(v.category)) {
        score += WEIGHTS.category;
        reasons.push(`Siz tanlagan «${v.category}» sohasida`);
      }
      if (v.arrangement === profile.preferredArrangement) {
        score += WEIGHTS.arrangement;
        reasons.push(v.arrangement === "remote" ? "Masofaviy ish" : "Siz xohlagan ish tartibi");
      }
      if (profile.region === v.region || v.region === "Remote") {
        score += WEIGHTS.location;
        reasons.push(v.region === "Remote" ? "Masofadan ishlash mumkin" : `Sizning hududingizda: ${v.region}`);
      }
      if (v.employmentType === profile.preferredType) {
        score += WEIGHTS.type;
        reasons.push("Siz xohlagan bandlik turi");
      }
      return { vacancyId: v.id, reasons, score };
    })
    .sort((a, b) => b.score - a.score);
}
