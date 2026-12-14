import { db, uid, Company, Vacancy, CandidateProfile, Resume } from "./db";
import { REGIONS, SKILLS } from "./constants";

const SAMPLE_COMPANIES = [
  { name: "Toshkent Digital", industry: "IT", desc: "Mahalliy raqamli mahsulotlar studiyasi." },
  { name: "Samarqand Design Lab", industry: "Design", desc: "Brending va UI/UX jamoasi." },
  { name: "Qashqadaryo Logistics", industry: "Logistics", desc: "Viloyat bo‘ylab yuk tashish." },
  { name: "G‘uzor AgroTech", industry: "Agriculture", desc: "Aqlli dehqonchilik yechimlari." },
  { name: "Buxoro Media House", industry: "Media", desc: "Kontent va video ishlab chiqarish." },
  { name: "Farg‘ona FinService", industry: "Finance", desc: "Mikromoliya va buxgalteriya." },
  { name: "Navoiy Industrial", industry: "Manufacturing", desc: "Sanoat uskunalari ta’miri." },
  { name: "Andijon Retail Group", industry: "Retail", desc: "Chakana savdo tarmog‘i." },
  { name: "Namangan EduHub", industry: "Education", desc: "Onlayn ta’lim platformasi." },
  { name: "Xorazm Hospitality", industry: "Hospitality", desc: "Mehmonxona va turizm." },
];

const SAMPLE_TITLES: Record<string, string[]> = {
  IT: ["Frontend Developer", "Backend Developer", "QA Engineer", "DevOps Engineer"],
  Design: ["UI/UX Designer", "Graphic Designer", "Product Designer"],
  Marketing: ["SMM Specialist", "Digital Marketer", "Content Manager"],
  Sales: ["Sales Manager", "Account Manager"],
  Education: ["Teacher", "Methodologist"],
  Finance: ["Financial Analyst", "Accountant"],
  Logistics: ["Logistics Coordinator", "Dispatcher"],
  "Customer Support": ["Support Specialist", "Call Center Operator"],
  HR: ["HR Manager", "Recruiter"],
};

export async function seedIfEmpty() {
  const count = await db.vacancies.count();
  if (count > 0) return;

  const companies: Company[] = SAMPLE_COMPANIES.map((c) => ({
    id: uid(), name: c.name, industry: c.industry, description: c.desc,
    locations: ["Toshkent shahri"], benefits: ["Rasmiy ish", "Sug‘urta"],
    isSample: true, createdAt: Date.now(), updatedAt: Date.now(),
  }));
  await db.companies.bulkAdd(companies);

  const vacancies: Vacancy[] = [];
  companies.forEach((c) => {
    const titles = SAMPLE_TITLES[c.industry] || ["Mutaxassis"];
    titles.forEach((title) => {
      vacancies.push({
        id: uid(), companyId: c.id, title,
        description: `${c.name} jamoasida ${title} lavozimiga taklif qilamiz.`,
        category: c.industry, industry: c.industry,
        region: REGIONS[Math.floor(Math.random() * (REGIONS.length - 1))],
        city: "Toshkent",
        arrangement: (["onsite", "remote", "hybrid"] as const)[Math.floor(Math.random() * 3)],
        employmentType: "full_time",
        experience: (["junior", "middle", "senior"] as const)[Math.floor(Math.random() * 3)],
        salaryMin: 5_000_000 + Math.floor(Math.random() * 10) * 1_000_000,
        salaryMax: 15_000_000 + Math.floor(Math.random() * 15) * 1_000_000,
        currency: "UZS", salaryPeriod: "month",
        skills: SKILLS.slice(0, 4).filter(() => Math.random() > 0.3),
        responsibilities: ["Vazifalarni bajarish", "Jamoa bilan ishlash"],
        requirements: ["Tegishli tajriba", "Kommunikativlik"],
        benefits: ["Rasmiy ish", "O‘qish imkoniyati"],
        positions: 1 + Math.floor(Math.random() * 3),
        status: "published", isSample: true,
        createdAt: Date.now() - Math.floor(Math.random() * 30) * 86400000,
        updatedAt: Date.now(),
      });
    });
  });
  await db.vacancies.bulkAdd(vacancies);

  const profile: CandidateProfile = {
    id: uid(), name: "Demo Foydalanuvchi", headline: "Frontend Developer",
    city: "Toshkent", region: "Toshkent shahri",
    summary: "React va TypeScript bilan ishlaydigan frontend dasturchi.",
    skills: ["React", "TypeScript", "Next.js", "Tailwind CSS"],
    interests: ["IT"], preferredArrangement: "remote", preferredType: "full_time",
    salaryMin: 8_000_000, salaryMax: 15_000_000, currency: "UZS",
    createdAt: Date.now(),
  };
  await db.profiles.add(profile);

  const resume: Resume = {
    id: uid(), profileId: profile.id, name: "Asosiy rezyume",
    language: "uz", template: "editorial", accent: "#FF6B35",
    sections: [
      { id: uid(), type: "summary", title: "Xulosa", items: [{ id: uid(), body: profile.summary }] },
      { id: uid(), type: "skills", title: "Mahoratlar", items: profile.skills.map((s) => ({ id: uid(), body: s })) },
    ],
    updatedAt: Date.now(),
  };
  await db.resumes.add(resume);
}
