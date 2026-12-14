import Fuse from "fuse.js";
import { Vacancy, Company } from "./db";

function normalize(s: string) {
  return s.toLowerCase()
    .replace(/[‘’'`]/g, "")
    .replace(/o‘/g, "o").replace(/g‘/g, "g");
}

export function searchVacancies(
  vacancies: Vacancy[],
  companies: Company[],
  query: string,
  filters: Partial<{
    category: string; region: string; arrangement: string;
    employmentType: string; experience: string; companyId: string;
  }> = {}
) {
  const cmap = new Map(companies.map((c) => [c.id, c]));
  const q = normalize(query.trim());

  let pool = vacancies.filter((v) => v.status === "published");
  if (filters.category) pool = pool.filter((v) => v.category === filters.category);
  if (filters.region) pool = pool.filter((v) => v.region === filters.region);
  if (filters.arrangement) pool = pool.filter((v) => v.arrangement === filters.arrangement);
  if (filters.employmentType) pool = pool.filter((v) => v.employmentType === filters.employmentType);
  if (filters.experience) pool = pool.filter((v) => v.experience === filters.experience);
  if (filters.companyId) pool = pool.filter((v) => v.companyId === filters.companyId);

  if (!q) return pool.sort((a, b) => b.createdAt - a.createdAt);

  const indexed = pool.map((v) => ({
    ...v,
    companyName: cmap.get(v.companyId)?.name ?? "",
  }));
  const fuse = new Fuse(indexed, {
    keys: ["title", "description", "companyName", "skills", "category", "city", "region"],
    threshold: 0.4, ignoreLocation: true,
  });
  const results = fuse.search(q).map((r) => {
    const { companyName, ...rest } = r.item;
    return rest as Vacancy;
  });
  return results;
}
