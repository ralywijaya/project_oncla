import type { Assignment, Classroom, Submission } from "./types";

const NAMES = [
  "Aditya Pratama", "Sekar Ningrum", "Bagas Kurniawan", "Dewi Lestari", "Rizky Maulana", "Putri Anjani",
  "Fajar Nugroho", "Maya Safitri", "Hendra Wijaya", "Nabila Zahra", "Dimas Saputra", "Citra Permata",
  "Eko Prasetyo", "Laras Wulandari", "Yoga Firmansyah", "Intan Kusuma", "Rangga Putra", "Salsa Amelia",
  "Wahyu Hidayat", "Tiara Ramadhani", "Galih Pamungkas", "Anisa Rahma", "Bima Sakti", "Fitri Handayani",
];

function makeClass(id: string, name: string, description: string, code: string, tone: Classroom["tone"], offset: number): Classroom {
  return {
    id, name, description, code, tone,
    students: NAMES.slice(offset, offset + 6).map((n, i) => ({ id: `${id}-s${i + 1}`, name: n })),
  };
}

export const seedClasses: Classroom[] = [
  makeClass("c8b", "IPA 8B", "Ilmu Pengetahuan Alam kelas 8B — semester ganjil.", "K7M2QX", "brand", 0),
  makeClass("c8c", "IPA 8C", "Ilmu Pengetahuan Alam kelas 8C — semester ganjil.", "R4TN9B", "accent", 6),
  makeClass("c9a", "IPA 9A", "Persiapan ujian: listrik dinamis dan kemagnetan.", "H8WZ3D", "ok", 12),
  makeClass("c9d", "IPA 9D", "Kelas pendamping untuk materi listrik dinamis.", "P2VL6S", "warn", 18),
];

/** Pembuat data pengumpulan yang deterministik (supaya tampilan awal selalu sama). */
function makeSubs(classes: Classroom[], classIds: string[], seed: number): Submission[] {
  const out: Submission[] = [];
  classes.filter((c) => classIds.includes(c.id)).forEach((c, ci) => {
    c.students.forEach((s, i) => {
      const k = (seed + i * 3 + ci * 5) % 10;
      if (k < 2) out.push({ studentId: s.id, classId: c.id, status: "belum" });
      else if (k < 4) out.push({ studentId: s.id, classId: c.id, status: "dikumpulkan", fileName: `${s.name.split(" ")[0]}-tugas.pdf` });
      else out.push({
        studentId: s.id, classId: c.id, status: "dinilai",
        fileName: `${s.name.split(" ")[0]}-tugas.pdf`,
        score: 52 + ((seed * 7 + i * 13 + ci * 11) % 46),
        feedback: "Sudah baik, pertahankan.",
      });
    });
  });
  return out;
}

export const seedAssignments: Assignment[] = [
  {
    id: "a1", title: "Laporan rantai makanan",
    instructions: "Buat laporan 2 halaman tentang rantai makanan di lingkungan sekitar rumah. Sertakan foto dan diagram.",
    attachments: [{ id: "f1", name: "panduan-laporan.pdf", kind: "file" }],
    deadline: "2026-11-05", classIds: ["c8b", "c8c"], submissions: makeSubs(seedClasses, ["c8b", "c8c"], 3),
  },
  {
    id: "a2", title: "Kuis arus dan tegangan",
    instructions: "Kerjakan 5 soal pilihan ganda. Waktu 30 menit.",
    attachments: [{ id: "f2", name: "https://contoh.sch.id/ringkasan-listrik", kind: "link" }],
    deadline: "2026-11-06", classIds: ["c9a", "c9d"], submissions: makeSubs(seedClasses, ["c9a", "c9d"], 5),
    questions: [
      { id: "q1", text: "Satuan kuat arus listrik adalah…", wrongPercent: 12 },
      { id: "q2", text: "Rumus hukum Ohm untuk mencari tegangan", wrongPercent: 38 },
      { id: "q3", text: "Hambatan pengganti rangkaian paralel", wrongPercent: 67 },
      { id: "q4", text: "Alat untuk mengukur beda potensial", wrongPercent: 25 },
      { id: "q5", text: "Daya listrik pada lampu 220 V / 0,5 A", wrongPercent: 54 },
    ],
  },
  {
    id: "a3", title: "Poster daur ulang",
    instructions: "Rancang poster A3 tentang cara mendaur ulang sampah plastik rumah tangga.",
    attachments: [],
    deadline: "2026-11-09", classIds: ["c8c"], submissions: makeSubs(seedClasses, ["c8c"], 8),
  },
  {
    id: "a4", title: "Kuis ekosistem",
    instructions: "Kuis singkat 4 soal tentang komponen ekosistem.",
    attachments: [{ id: "f3", name: "materi-ekosistem.pptx", kind: "file" }],
    deadline: "2026-11-12", classIds: ["c8b", "c8c"], submissions: makeSubs(seedClasses, ["c8b", "c8c"], 1),
    questions: [
      { id: "q1", text: "Contoh komponen abiotik", wrongPercent: 18 },
      { id: "q2", text: "Peran pengurai dalam ekosistem", wrongPercent: 61 },
      { id: "q3", text: "Perbedaan produsen dan konsumen", wrongPercent: 33 },
      { id: "q4", text: "Piramida jumlah individu", wrongPercent: 72 },
    ],
  },
];

import type { Prefs, Profile } from "./types";

export const seedProfile: Profile = {
  name: "Rina Wulandari",
  email: "rina.wulandari@sekolah.sch.id",
  phone: "0812-3456-7890",
  address: "Jl. Pandanaran No. 12, Semarang",
  age: "34",
  school: "SMP Negeri 2 Semarang",
  subject: "Ilmu Pengetahuan Alam",
  bio: "Mengajar IPA kelas 8 dan 9. Suka praktikum sederhana dengan bahan sehari-hari.",
};

export const seedPrefs: Prefs = {
  emailSubmit: true,
  emailDeadline: true,
  weeklyReport: false,
  browserPush: false,
};
