import { Application, Interview } from "./db";

export function applicationsToCSV(apps: Application[]): string {
  const header = ["ID", "VacancyID", "Status", "CreatedAt"];
  const rows = apps.map((a) => [
    a.id, a.vacancyId, a.status, new Date(a.createdAt).toISOString(),
  ]);
  return [header, ...rows].map((r) => r.map(escapeCSV).join(",")).join("\r\n");
}

function escapeCSV(v: unknown) {
  const s = String(v ?? "");
  if (/^[=+\-@]/.test(s)) return `'${s}`;
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export async function interviewsToXLSX(interviews: Interview[]) {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Interviews");
  ws.columns = [
    { header: "ID", key: "id", width: 30 },
    { header: "Date", key: "date", width: 15 },
    { header: "Start", key: "start", width: 10 },
    { header: "End", key: "end", width: 10 },
    { header: "Type", key: "type", width: 15 },
    { header: "Status", key: "status", width: 15 },
  ];
  interviews.forEach((i) => ws.addRow(i));
  ws.views = [{ state: "frozen", ySplit: 1 }];
  const buf = await wb.xlsx.writeBuffer();
  return new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

export async function resumeToPDF(html: string, filename = "resume.pdf") {
  const pdfMakeMod: any = await import("pdfmake/build/pdfmake");
  const pdfFontsMod: any = await import("pdfmake/build/vfs_fonts");
  const pdfMake = pdfMakeMod.default || pdfMakeMod;
  const pdfFonts = pdfFontsMod.default || pdfFontsMod;

  // pdfmake vfs ni turli versiyalarda turlicha joylashgan
  const vfs = pdfFonts?.pdfMake?.vfs || pdfFonts?.vfs || pdfFonts;
  pdfMake.vfs = vfs;

  const doc = {
    content: [{ text: html.replace(/<[^>]+>/g, ""), style: "doc" }],
    styles: { doc: { fontSize: 11 } },
  };
  pdfMake.createPdf(doc).download(filename);
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function backupJSON(data: Record<string, unknown>) {
  return new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
}
