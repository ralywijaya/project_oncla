import { STATUS_LABEL, type Assignment, type Classroom } from "../data/types";

export function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

export function formatScore(value: number | null): string {
  return value === null ? "–" : value.toFixed(1).replace(".", ",");
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

export function isOverdue(iso: string): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(`${iso}T00:00:00`) < today;
}

function csvEscape(value: string | number): string {
  const s = String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Laporan nilai dalam CSV (bisa dibuka di Excel / Google Sheets). */
export function buildReportCsv(assignments: Assignment[], classes: Classroom[], classId: string): string {
  const rows: Array<Array<string | number>> = [["Tugas", "Kelas", "Nama siswa", "Status", "Nilai", "Feedback"]];
  for (const a of assignments) {
    for (const s of a.submissions) {
      if (classId !== "all" && s.classId !== classId) continue;
      const cls = classes.find((c) => c.id === s.classId);
      const stu = cls?.students.find((x) => x.id === s.studentId);
      rows.push([a.title, cls?.name ?? "", stu?.name ?? "", STATUS_LABEL[s.status], s.score ?? "", s.feedback ?? ""]);
    }
  }
  return "\uFEFF" + rows.map((r) => r.map(csvEscape).join(",")).join("\r\n");
}

export function downloadText(filename: string, text: string, mime = "text/csv;charset=utf-8"): void {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: mime }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  } catch {
    /* unduhan gagal — abaikan */
  }
}
