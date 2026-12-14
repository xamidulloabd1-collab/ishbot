import Dexie, { Table } from "dexie";

export interface CandidateProfile {
  id: string; name: string; headline: string; city: string; region: string;
  summary: string; skills: string[]; interests: string[];
  preferredArrangement: string; preferredType: string;
  salaryMin?: number; salaryMax?: number; currency?: string; availability?: string;
  email?: string; phone?: string; photo?: string; createdAt: number;
}
export interface Company {
  id: string; name: string; industry: string; description: string;
  size?: string; founded?: number; website?: string;
  locations: string[]; benefits: string[]; culture?: string; logo?: string;
  isSample?: boolean; createdAt: number; updatedAt: number;
}
export interface Vacancy {
  id: string; companyId: string; title: string; description: string;
  category: string; industry: string; region: string; city: string;
  arrangement: "onsite" | "remote" | "hybrid"; employmentType: string;
  experience: string; salaryMin?: number; salaryMax?: number;
  currency?: string; salaryPeriod?: string; salaryNegotiable?: boolean;
  skills: string[]; responsibilities: string[]; requirements: string[];
  benefits: string[]; deadline?: number; positions: number;
  status: "draft" | "published" | "paused" | "closed" | "archived";
  isSample?: boolean;
  screeningQuestions?: { id: string; q: string; type: string; required: boolean }[];
  createdAt: number; updatedAt: number;
}
export interface ResumeSection {
  id: string;
  type: "summary"|"experience"|"education"|"skills"|"languages"|"projects"|"certifications"|"custom";
  title: string;
  items: { id: string; title?: string; subtitle?: string; date?: string; body?: string }[];
}
export interface Resume {
  id: string; profileId: string; name: string;
  language: "uz"|"ru"|"en"; template: string; accent: string;
  sections: ResumeSection[]; updatedAt: number;
}
export type ApplicationStatus =
  | "draft"|"submitted"|"reviewing"|"shortlisted"
  | "interview_scheduled"|"interview_completed"|"offer"
  | "accepted"|"rejected"|"withdrawn";

export interface Application {
  id: string; vacancyId: string; companyId: string; candidateId: string;
  resumeSnapshot: Resume; coverLetter?: string;
  screeningAnswers?: Record<string, string>;
  status: ApplicationStatus;
  history: { status: ApplicationStatus; at: number; note?: string }[];
  createdAt: number; updatedAt: number; notes?: string;
}
export interface Interview {
  id: string; applicationId: string; candidateId: string; vacancyId: string;
  interviewer: string; date: string; start: string; end: string;
  timezone: string;
  type: "phone"|"video"|"onsite"|"technical"|"hr"|"final";
  location?: string; meetingUrl?: string; notes?: string;
  status: "scheduled"|"completed"|"cancelled"; createdAt: number;
}
export interface Favorite {
  id: string; kind: "vacancy"|"company"|"search"; refId: string;
  collection?: string; createdAt: number;
}
export interface Notification {
  id: string; title: string; body: string; kind: string;
  refId?: string; read: boolean; createdAt: number;
}
export interface ChatMessage {
  id: string; role: "user"|"bot"; text: string; at: number;
  buttons?: { label: string; value: string }[];
}
export interface BotSession {
  id: string; state: string; data: Record<string, any>;
  messages: ChatMessage[]; updatedAt: number;
}
export interface CareerGoal { id: string; title: string; horizonDays: number; createdAt: number; }
export interface CareerTask { id: string; title: string; done: boolean; due?: number; goalId?: string; }

export class IshBotDB extends Dexie {
  profiles!: Table<CandidateProfile>;
  companies!: Table<Company>;
  vacancies!: Table<Vacancy>;
  resumes!: Table<Resume>;
  applications!: Table<Application>;
  interviews!: Table<Interview>;
  favorites!: Table<Favorite>;
  notifications!: Table<Notification>;
  botSessions!: Table<BotSession>;
  careerGoals!: Table<CareerGoal>;
  careerTasks!: Table<CareerTask>;
  constructor() {
    super("ishbot-db");
    this.version(1).stores({
      profiles: "id, name, city",
      companies: "id, name, industry",
      vacancies: "id, companyId, status, category, city, region, arrangement, createdAt",
      resumes: "id, profileId, updatedAt",
      applications: "id, vacancyId, candidateId, status, createdAt",
      interviews: "id, applicationId, candidateId, date, status",
      favorites: "id, kind, refId",
      notifications: "id, read, createdAt",
      botSessions: "id, updatedAt",
      careerGoals: "id, createdAt",
      careerTasks: "id, done, goalId",
    });
  }
}
export const db = new IshBotDB();
export const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID?.()) ||
  `id_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
