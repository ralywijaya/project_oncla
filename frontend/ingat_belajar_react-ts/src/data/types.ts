import type { Tone } from "./mock";

export type ClassTone = "brand" | "accent" | "ok" | "warn";
export type SubStatus = "belum" | "dikumpulkan" | "dinilai";

export interface Student {
  id: string;
  name: string;
}

export interface Classroom {
  id: string;
  name: string;
  description: string;
  code: string; // kode undangan
  tone: ClassTone;
  students: Student[];
}

export interface Attachment {
  id: string;
  name: string;
  kind: "file" | "link";
}

export interface Submission {
  studentId: string;
  classId: string;
  status: SubStatus;
  fileName?: string;
  score?: number;
  feedback?: string;
}

export interface QuestionStat {
  id: string;
  text: string;
  wrongPercent: number; // 0–100
}

export interface Assignment {
  id: string;
  title: string;
  instructions: string;
  attachments: Attachment[];
  deadline: string; // yyyy-mm-dd
  classIds: string[];
  submissions: Submission[];
  questions?: QuestionStat[];
}

export const STATUS_LABEL: Record<SubStatus, string> = {
  belum: "Belum mengerjakan",
  dikumpulkan: "Menunggu penilaian",
  dinilai: "Sudah dinilai",
};

export const STATUS_TONE: Record<SubStatus, Tone> = {
  belum: "danger",
  dikumpulkan: "warn",
  dinilai: "ok",
};

export const CLASS_TONES: readonly ClassTone[] = ["brand", "accent", "ok", "warn"] as const;

export interface Profile {
  name: string;
  email: string;
  phone: string;
  address: string;
  age: string;
  school: string;
  subject: string;
  bio: string;
}

export interface Prefs {
  emailSubmit: boolean; // email saat siswa mengumpulkan tugas
  emailDeadline: boolean; // pengingat tenggat
  weeklyReport: boolean; // ringkasan mingguan
  browserPush: boolean; // notifikasi browser
}
