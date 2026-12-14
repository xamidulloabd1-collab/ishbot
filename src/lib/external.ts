import { db, uid, Vacancy } from "./db";

const HH_API = "https://api.hh.uz/vacancies";

interface HHVacancy {
  id: string; name: string;
  employer?: { name?: string };
  area?: { name?: string };
  salary?: { from?: number; to?: number; currency?: string };
  snippet?: { requirement?: string; responsibility?: string };
  alternate_url?: string; published_at?: string;
  experience?: { id?: string };
  employment?: { id?: string };
  schedule?: { id?: string };
}

export async function fetchHHVacancies(query = "frontend", perPage = 20): Promise<Vacancy[]> {
  try {
    const url = `${HH_API}?text=${encodeURIComponent(query)}&area=97&per_page=${perPage}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HH API ${res.status}`);
    const data = await res.json();
    const items: HHVacancy[] = data.items || [];
    const results: Vacancy[] = [];
    for (const h of items) {
      const companyName = h.employer?.name || "Noma’lum kompaniya";
      const city = h.area?.name || "Toshkent";
      let company = await db.companies.where("name").equals(companyName).first();
      if (!company) {
        company = {
          id: uid(), name: companyName, industry: "IT",
          description: `${companyName} — hh.uz orqali topilgan kompaniya.`,
          locations: [city], benefits: [], isSample: false,
          createdAt: Date.now(), updatedAt: Date.now(),
        };
        await db.companies.add(company);
      }
      results.push({
        id: `hh_${h.id}`, companyId: company.id, title: h.name,
        description: [
          h.snippet?.responsibility?.replace(/<[^>]+>/g, "") || "",
          h.snippet?.requirement?.replace(/<[^>]+>/g, "") || "",
        ].filter(Boolean).join("\n\n") || "Tavsif mavjud emas.",
        category: "IT", industry: "IT", region: city, city,
        arrangement: h.schedule?.id === "remote" ? "remote" : "onsite",
        employmentType: mapEmployment(h.employment?.id),
        experience: mapExperience(h.experience?.id),
        salaryMin: h.salary?.from, salaryMax: h.salary?.to,
        currency: h.salary?.currency || "UZS", salaryPeriod: "month",
        skills: [], responsibilities: [], requirements: [], benefits: [],
        positions: 1, status: "published", isSample: false,
        createdAt: h.published_at ? new Date(h.published_at).getTime() : Date.now(),
        updatedAt: Date.now(),
      });
    }
    return results;
  } catch (e) {
    console.error("HH fetch error:", e);
    return [];
  }
}

function mapEmployment(id?: string): string {
  switch (id) {
    case "full": return "full_time";
    case "part": return "part_time";
    case "probation": return "contract";
    case "project": return "project";
    default: return "full_time";
  }
}
function mapExperience(id?: string): string {
  switch (id) {
    case "noExperience": return "none";
    case "between1And3": return "middle";
    case "between3And6": return "senior";
    case "moreThan6": return "lead";
    default: return "middle";
  }
}

export async function fetchRemoteJobs(limit = 20): Promise<Vacancy[]> {
  try {
    const res = await fetch(`https://remote-jobs-api.tten.no/jobs?limit=${limit}`);
    if (!res.ok) throw new Error(`Remote API ${res.status}`);
    const data = await res.json();
    const items: any[] = data.jobs || data || [];
    const results: Vacancy[] = [];
    for (const j of items) {
      const companyName = j.company || "Remote Company";
      let company = await db.companies.where("name").equals(companyName).first();
      if (!company) {
        company = {
          id: uid(), name: companyName, industry: "IT",
          description: `${companyName} — remote jobs.`,
          locations: ["Remote"], benefits: [], isSample: false,
          createdAt: Date.now(), updatedAt: Date.now(),
        };
        await db.companies.add(company);
      }
      results.push({
        id: `rj_${j.id || uid()}`, companyId: company.id,
        title: j.title || "Remote Role",
        description: (j.description || "").slice(0, 2000),
        category: j.category || "IT", industry: "IT",
        region: "Remote", city: "Remote", arrangement: "remote",
        employmentType: "full_time", experience: "middle",
        salaryMin: undefined, salaryMax: undefined,
        currency: "USD", salaryPeriod: "month",
        skills: Array.isArray(j.tags) ? j.tags.slice(0, 8) : [],
        responsibilities: [], requirements: [], benefits: [],
        positions: 1, status: "published", isSample: false,
        createdAt: j.published ? new Date(j.published).getTime() : Date.now(),
        updatedAt: Date.now(),
      });
    }
    return results;
  } catch (e) {
    console.error("Remote fetch error:", e);
    return [];
  }
}

export async function syncExternalJobs() {
  const [hh, remote] = await Promise.all([
    fetchHHVacancies("frontend", 15),
    fetchRemoteJobs(15),
  ]);
  const all = [...hh, ...remote];
  for (const v of all) {
    const exists = await db.vacancies.get(v.id);
    if (!exists) await db.vacancies.add(v);
  }
  return { hh: hh.length, remote: remote.length, total: all.length };
}
