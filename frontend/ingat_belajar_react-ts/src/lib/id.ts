const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function uid(): string {
  return Math.random().toString(36).slice(2, 9);
}

/** Kode undangan 6 karakter (tanpa huruf/angka yang mirip). */
export function genCode(): string {
  let out = "";
  for (let i = 0; i < 6; i++) out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return out;
}
