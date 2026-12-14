"use client";
import { useEffect, useRef, useState } from "react";
import { db, ChatMessage, uid } from "@/lib/db";
import { searchVacancies } from "@/lib/search";
import { useApp } from "@/lib/store";
import { toast } from "sonner";

const SESSION_ID = "demo-session";

const MENU_BUTTONS: ChatMessage["buttons"] = [
  { label: "Vakansiyalar", value: "/jobs" },
  { label: "Qidirish", value: "/search" },
  { label: "Kategoriyalar", value: "/categories" },
  { label: "Remote", value: "/remote" },
  { label: "Saqlangan", value: "/saved" },
  { label: "Arizalarim", value: "/applications" },
  { label: "Suhbatlar", value: "/interviews" },
  { label: "Yordam", value: "/help" },
];

export default function BotSimulatorPage() {
  const { profileId } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [state, setState] = useState("menu");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      const s = await db.botSessions.get(SESSION_ID);
      if (s) { setMessages(s.messages); setState(s.state); }
      else {
        const init: ChatMessage = {
          id: uid(), role: "bot",
          text: "Assalomu alaykum! IshBot botiga xush kelibsiz.\nBuyruqni tanlang:",
          at: Date.now(), buttons: MENU_BUTTONS,
        };
        setMessages([init]);
        await db.botSessions.put({ id: SESSION_ID, state: "menu", data: {}, messages: [init], updatedAt: Date.now() });
      }
    })();
  }, []);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const save = async (msgs: ChatMessage[], st: string) => {
    setMessages(msgs);
    setState(st);
    await db.botSessions.put({ id: SESSION_ID, state: st, data: {}, messages: msgs, updatedAt: Date.now() });
  };

  const push = async (msg: ChatMessage) => save([...messages, msg], state);

  const handle = async (text: string) => {
    const userMsg: ChatMessage = { id: uid(), role: "user", text, at: Date.now() };
    let next = [...messages, userMsg];

    const reply = async (body: string, buttons?: ChatMessage["buttons"], newState = "menu") => {
      const botMsg: ChatMessage = { id: uid(), role: "bot", text: body, at: Date.now(), buttons };
      next = [...next, botMsg];
      await save(next, newState);
    };

    if (text === "/start" || text === "/reset") {
      await db.botSessions.delete(SESSION_ID);
      window.location.reload();
      return;
    } else if (text === "/jobs") {
      const all = await db.vacancies.where("status").equals("published").toArray();
      const list = all.slice(0, 5);
      const body = list.length
        ? `Topilgan ${list.length} ta vakansiya:\n` + list.map((v, i) => `${i + 1}. ${v.title} — ${v.city}`).join("\n")
        : "Hozircha vakansiya yo‘q.";
      await reply(body, list.map((v) => ({ label: v.title, value: `/job ${v.id}` })));
    } else if (text === "/categories") {
      const cats = ["IT", "Design", "Marketing", "Sales", "Finance", "Education"];
      await reply("Kategoriyani tanlang:", cats.map((c) => ({ label: c, value: `/cat ${c}` })));
    } else if (text === "/remote") {
      const all = await db.vacancies.where("status").equals("published").toArray();
      const remotes = all.filter((v) => v.arrangement === "remote").slice(0, 5);
      await reply(remotes.length ? `Masofaviy ishlar (${remotes.length}):\n` + remotes.map((v) => `• ${v.title}`).join("\n") : "Hozircha masofaviy ish yo‘q.");
    } else if (text === "/saved") {
      const favs = await db.favorites.where("kind").equals("vacancy").toArray();
      const vs = await Promise.all(favs.map((f) => db.vacancies.get(f.refId)));
      const list = vs.filter(Boolean).slice(0, 5);
      await reply(list.length ? `Saqlangan (${list.length}):\n` + list.map((v: any) => `• ${v.title}`).join("\n") : "Saqlangan vakansiyalar yo‘q.");
    } else if (text === "/applications") {
      const apps = profileId ? await db.applications.where("candidateId").equals(profileId).toArray() : [];
      await reply(apps.length ? `Sizda ${apps.length} ta ariza bor.` : "Hali arizalar yo‘q.");
    } else if (text === "/interviews") {
      const ivs = await db.interviews.toArray();
      await reply(ivs.length ? `Suhbatlar (${ivs.length}):\n` + ivs.slice(0, 5).map((i) => `• ${i.date} ${i.start}`).join("\n") : "Suhbat yo‘q.");
    } else if (text === "/help") {
      await reply("Buyruqlar:\n/jobs — vakansiyalar\n/search — qidirish\n/categories — kategoriyalar\n/remote — masofaviy\n/saved — saqlangan\n/applications — arizalar\n/interviews — suhbatlar\n/reset — sessiyani tozalash", MENU_BUTTONS);
    } else if (text === "/search") {
      await reply("Qidiruv so‘zini yozing:", undefined, "search");
    } else if (text.startsWith("/job ")) {
      const id = text.slice(5).trim();
      const v = await db.vacancies.get(id);
      if (v) await reply(`📌 ${v.title}\n${v.city} · ${v.arrangement}\n\n${v.description.slice(0, 200)}`);
      else await reply("Vakansiya topilmadi.");
    } else if (text.startsWith("/cat ")) {
      const cat = text.slice(5).trim();
      const all = await db.vacancies.where("status").equals("published").toArray();
      const vs = all.filter((v) => v.category === cat).slice(0, 5);
      await reply(vs.length ? `«${cat}» (${vs.length}):\n` + vs.map((v) => `• ${v.title}`).join("\n") : "Bu kategoriyada vakansiya yo‘q.");
    } else if (state === "search") {
      const vs = await db.vacancies.toArray();
      const cs = await db.companies.toArray();
      const results = searchVacancies(vs, cs, text).slice(0, 5);
      await reply(results.length ? `Natijalar:\n` + results.map((v) => `• ${v.title} (${v.city})`).join("\n") : "Natija topilmadi.");
    } else {
      await reply("Buyruqni tanlang:", MENU_BUTTONS);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="font-display text-2xl font-bold mb-2">Telegram simulyator</h1>
      <p className="text-xs text-ink/60 mb-4">Lokal state-machine · Haqiqiy Telegram emas</p>
      <div className="card p-4 h-[560px] flex flex-col">
        <div className="flex-1 overflow-y-auto space-y-2">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                m.role === "user" ? "bg-orange text-white" : "bg-black/5 dark:bg-white/10"
              }`}>
                <p className="whitespace-pre-line">{m.text}</p>
                {m.buttons && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {m.buttons.map((b) => (
                      <button key={b.value} onClick={() => handle(b.value)}
                        className="text-xs px-2 py-1 rounded-lg bg-white/80 dark:bg-black/30 hover:bg-white">{b.label}</button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
        <form onSubmit={(e) => { e.preventDefault(); if (input.trim()) { handle(input); setInput(""); } }}
          className="mt-3 flex gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Buyruq yoki xabar..." className="input" />
          <button className="btn-primary">Yuborish</button>
        </form>
      </div>
    </div>
  );
}
