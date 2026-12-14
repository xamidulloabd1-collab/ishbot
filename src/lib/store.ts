"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
type Lang = "uz"|"ru"|"en";
type Theme = "light"|"dark"|"system";
type Mode = "seeker"|"employer";
interface AppState {
  lang: Lang; theme: Theme; mode: Mode;
  profileId: string | null; companyId: string | null;
  onboardedSeeker: boolean; onboardedEmployer: boolean;
  setLang: (l: Lang) => void;
  setTheme: (t: Theme) => void;
  setMode: (m: Mode) => void;
  setProfile: (id: string | null) => void;
  setCompany: (id: string | null) => void;
  setOnboarded: (who: "seeker"|"employer", v: boolean) => void;
  reset: () => void;
}
export const useApp = create<AppState>()(persist(
  (set) => ({
    lang: "uz", theme: "system", mode: "seeker",
    profileId: null, companyId: null,
    onboardedSeeker: false, onboardedEmployer: false,
    setLang: (lang) => set({ lang }),
    setTheme: (theme) => set({ theme }),
    setMode: (mode) => set({ mode }),
    setProfile: (profileId) => set({ profileId }),
    setCompany: (companyId) => set({ companyId }),
    setOnboarded: (who, v) =>
      set(who === "seeker" ? { onboardedSeeker: v } : { onboardedEmployer: v }),
    reset: () => set({ profileId: null, companyId: null, onboardedSeeker: false, onboardedEmployer: false }),
  }),
  { name: "ishbot-prefs" }
));
