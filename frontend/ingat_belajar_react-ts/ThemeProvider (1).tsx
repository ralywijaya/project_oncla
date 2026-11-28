export type Tone = "brand" | "ok" | "warn" | "danger";

export interface ClassRow {
  id: string;
  name: string;
  topic: string;
  progress: number;
  students: number;
  statusLabel: string;
  tone: Tone;
}

export interface Assignment {
  id: string;
  title: string;
  meta: string;
  submitted: number;
  total: number;
}

export interface StudentAlert {
  id: string;
  name: string;
  reason: string;
  levelLabel: string;
  tone: Tone;
}

export interface Session {
  id: string;
  time: string;
  title: string;
  place: string;
}

export const summary = [
  { label: "Siswa aktif", value: "148" },
  { label: "Kehadiran", value: "92%" },
  { label: "Tugas perlu dinilai", value: "23" },
  { label: "Rata-rata nilai", value: "78,4" },
] as const;

export const classes: ClassRow[] = [
  { id: "8b", name: "IPA 8B", topic: "Ekosistem", progress: 72, students: 31, statusLabel: "Sesuai jadwal", tone: "ok" },
  { id: "8c", name: "IPA 8C", topic: "Ekosistem", progress: 48, students: 30, statusLabel: "Agak tertinggal", tone: "warn" },
  { id: "9a", name: "IPA 9A", topic: "Listrik dinamis", progress: 86, students: 29, statusLabel: "Sesuai jadwal", tone: "ok" },
  { id: "9d", name: "IPA 9D", topic: "Listrik dinamis", progress: 27, students: 28, statusLabel: "Perlu perhatian", tone: "danger" },
];

export const assignments: Assignment[] = [
  { id: "a1", title: "Laporan rantai makanan", meta: "IPA 8B · tenggat kemarin", submitted: 25, total: 31 },
  { id: "a2", title: "Kuis arus dan tegangan", meta: "IPA 9A · tenggat hari ini", submitted: 16, total: 29 },
  { id: "a3", title: "Poster daur ulang", meta: "IPA 8C · tenggat Senin", submitted: 6, total: 30 },
];

export const studentAlerts: StudentAlert[] = [
  { id: "s1", name: "Aditya Pratama", reason: "Belum mengumpulkan 3 tugas", levelLabel: "Tinggi", tone: "danger" },
  { id: "s2", name: "Sekar Ningrum", reason: "Nilai kuis turun 18 poin", levelLabel: "Sedang", tone: "warn" },
  { id: "s3", name: "Bagas Kurniawan", reason: "Absen 2 kali minggu ini", levelLabel: "Sedang", tone: "warn" },
];

export const sessions: Session[] = [
  { id: "t1", time: "07.30", title: "Piket dan apel", place: "Lapangan utama" },
  { id: "t2", time: "09.30", title: "IPA 8B – Ekosistem", place: "Lab IPA 2" },
  { id: "t3", time: "11.15", title: "IPA 9A – Praktikum rangkaian", place: "Lab IPA 1" },
  { id: "t4", time: "13.00", title: "Rapat tim kurikulum", place: "Ruang guru" },
];
