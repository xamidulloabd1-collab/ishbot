import { db, uid, Interview } from "./db";

function toMin(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}
export function overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  const as = toMin(aStart), ae = toMin(aEnd), bs = toMin(bStart), be = toMin(bEnd);
  return as < be && bs < ae;
}

export async function createInterviewSafe(input: Omit<Interview, "id" | "createdAt" | "status">) {
  return db.transaction("rw", db.interviews, async () => {
    const existing = await db.interviews
      .where("date").equals(input.date).toArray();
    const active = existing.filter((i) => i.status !== "cancelled");
    const conflict = active.find((i) =>
      (i.candidateId === input.candidateId || i.interviewer === input.interviewer) &&
      overlaps(i.start, i.end, input.start, input.end)
    );
    if (conflict) throw new Error("Suhbat vaqti to‘qnashadi");
    const iv: Interview = { ...input, id: uid(), status: "scheduled", createdAt: Date.now() };
    await db.interviews.add(iv);
    return iv;
  });
}

export function exportICS(interviews: Interview[]) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//IshBot//Interview//UZ",
  ];
  interviews.forEach((i) => {
    const start = `${i.date.replace(/-/g, "")}T${i.start.replace(":", "")}00`;
    const end = `${i.date.replace(/-/g, "")}T${i.end.replace(":", "")}00`;
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${i.id}@ishbot`);
    lines.push(`DTSTART;TZID=${i.timezone}:${start}`);
    lines.push(`DTEND;TZID=${i.timezone}:${end}`);
    lines.push(`SUMMARY:IshBot suhbat (${i.type})`);
    lines.push(`DESCRIPTION:${i.notes || ""}`);
    lines.push("END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
