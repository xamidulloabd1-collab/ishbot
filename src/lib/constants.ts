export const CATEGORIES = [
  "IT","Design","Marketing","Sales","Education","Finance","Accounting",
  "Administration","Logistics","Customer Support","Retail","Construction",
  "Manufacturing","Hospitality","Agriculture","Media","HR","Services",
] as const;
export const REGIONS = [
  "Toshkent shahri","Toshkent viloyati","Qashqadaryo","Samarqand",
  "Buxoro","Navoiy","Surxondaryo","Jizzax","Sirdaryo",
  "Farg‘ona","Andijon","Namangan","Xorazm","Qoraqalpog‘iston","Remote",
] as const;
export const CITIES: Record<string, string[]> = {
  "Toshkent shahri": ["Toshkent","Chilonzor","Yunusobod","Mirzo Ulug‘bek"],
  "Qashqadaryo": ["Qarshi","G‘uzor","Shahrisabz","Kitob"],
  "Samarqand": ["Samarqand","Kattaqo‘rg‘on"],
  "Buxoro": ["Buxoro","G‘ijduvon"],
  "Farg‘ona": ["Farg‘ona","Qo‘qon","Marg‘ilon"],
  "Remote": ["Remote"],
};
export const ARRANGEMENTS = ["onsite","remote","hybrid"] as const;
export const EMPLOYMENT_TYPES = [
  "full_time","part_time","internship","freelance",
  "contract","temporary","seasonal","project",
] as const;
export const EXPERIENCE_LEVELS = [
  "none","internship","junior","middle","senior","lead","management",
] as const;
export const CURRENCIES = ["UZS","USD","EUR","RUB","KZT"] as const;
export const SALARY_PERIODS = ["hour","day","month","year","project"] as const;
export const SKILLS = [
  "HTML","CSS","JavaScript","TypeScript","React","Next.js","Tailwind CSS",
  "Node.js","Python","SQL","REST APIs","PostgreSQL","Figma","UI Design",
  "UX Research","Graphic Design","Sales","Communication","Project Management",
  "Marketing","Customer Support","Excel","1C","Analytics",
] as const;
export const STATUS_COLORS: Record<string,string> = {
  draft: "bg-gray-100 text-gray-700",
  submitted: "bg-blue-100 text-blue-700",
  reviewing: "bg-amber-100 text-amber-800",
  shortlisted: "bg-lime-100 text-lime-800",
  interview_scheduled: "bg-orange-100 text-orange-800",
  interview_completed: "bg-purple-100 text-purple-800",
  offer: "bg-emerald-100 text-emerald-800",
  accepted: "bg-emerald-200 text-emerald-900",
  rejected: "bg-red-100 text-red-700",
  withdrawn: "bg-gray-200 text-gray-700",
};
