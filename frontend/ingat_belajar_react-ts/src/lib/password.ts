export interface Strength {
  value: number; // 0–100
  label: string;
  tone: "ok" | "warn" | "danger";
}

/** Penilaian kekuatan kata sandi sederhana (panjang + variasi karakter). */
export function passwordStrength(pw: string): Strength {
  if (!pw) return { value: 0, label: "Belum diisi", tone: "danger" };
  const checks = [pw.length >= 8, pw.length >= 12, /[a-z]/.test(pw) && /[A-Z]/.test(pw), /\d/.test(pw), /[^A-Za-z0-9]/.test(pw)];
  const score = checks.filter(Boolean).length;
  if (score <= 2) return { value: 25, label: "Lemah", tone: "danger" };
  if (score <= 3) return { value: 55, label: "Cukup", tone: "warn" };
  if (score === 4) return { value: 80, label: "Kuat", tone: "ok" };
  return { value: 100, label: "Sangat kuat", tone: "ok" };
}
