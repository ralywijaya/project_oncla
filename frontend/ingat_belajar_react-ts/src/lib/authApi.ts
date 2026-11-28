/**
 * BACKEND TIRUAN UNTUK DEMO.
 * Data disimpan di localStorage browser dan sandi di-hash SHA-256 + salt.
 * Ini BUKAN keamanan produksi: ganti seluruh file ini dengan panggilan ke API server asli.
 */
import { genCode } from "./id";

export class AuthError extends Error {}
export function errMsg(e: unknown): string {
  return e instanceof Error ? e.message : "Terjadi kesalahan. Coba lagi.";
}

export interface UserRecord {
  id: string;
  accountId: string; // ID akun yang bisa dibagikan, contoh PK-48213
  name: string;
  email: string;
  phone: string;
  address: string;
  age: number;
  school?: string;
  subject?: string;
  bio?: string;
  googleLinked: boolean;
  salt: string;
  hash: string;
}
export type PublicUser = Omit<UserRecord, "salt" | "hash">;

export interface RegisterInput {
  name: string; email: string; phone: string; address: string; age: number; password: string; googleLinked: boolean;
}

export const DEMO_ACCOUNT = { name: "Rina Wulandari", password: "Guru12345!", accountId: "PK-10001" };

const USERS_KEY = "pk-users";
const SESSION_KEY = "pk-session";
const RESET_KEY = "pk-reset";
const RESET_TTL_MS = 15 * 60 * 1000;

let cache: UserRecord[] | null = null;

function users(): UserRecord[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(USERS_KEY);
    cache = raw ? (JSON.parse(raw) as UserRecord[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}
function save(list: UserRecord[]): void {
  cache = list;
  try { localStorage.setItem(USERS_KEY, JSON.stringify(list)); } catch { /* mode privat: data hanya di memori */ }
}

function toPublic(u: UserRecord): PublicUser {
  const { salt: _salt, hash: _hash, ...rest } = u;
  return rest;
}

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
const hashPw = (pw: string, salt: string) => sha256(`${salt}:${pw}`);
function randomHex(bytes: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes))).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const norm = (s: string) => s.trim().toLowerCase();
const EMAIL_RE = /^\S+@\S+\.\S+$/;

let seeding: Promise<void> | null = null;
/** Membuat akun demo saat pertama kali dibuka. */
export function ensureSeed(): Promise<void> {
  if (!seeding) {
    seeding = (async () => {
      if (users().length > 0) return;
      const salt = randomHex(8);
      save([{
        id: "u-demo", accountId: DEMO_ACCOUNT.accountId, name: DEMO_ACCOUNT.name, email: "rina.wulandari@sekolah.sch.id",
        phone: "0812-3456-7890", address: "Jl. Pandanaran No. 12, Semarang", age: 34,
        school: "SMP Negeri 2 Semarang", subject: "Ilmu Pengetahuan Alam",
        bio: "Mengajar IPA kelas 8 dan 9. Suka praktikum sederhana dengan bahan sehari-hari.",
        googleLinked: true, salt, hash: await hashPw(DEMO_ACCOUNT.password, salt),
      }]);
    })();
  }
  return seeding;
}

// ---- pembatas percobaan masuk (sederhana) ----
const failures = new Map<string, { count: number; until: number }>();
function checkLock(key: string): void {
  const f = failures.get(key);
  if (f && f.until > Date.now()) {
    throw new AuthError(`Terlalu banyak percobaan. Coba lagi dalam ${Math.ceil((f.until - Date.now()) / 1000)} detik.`);
  }
}
function recordFail(key: string): void {
  const f = failures.get(key) ?? { count: 0, until: 0 };
  f.count += 1;
  if (f.count >= 5) { f.until = Date.now() + 30_000; f.count = 0; }
  failures.set(key, f);
}

// ---- sesi ----
export function getSessionUserId(): string | null {
  try { return localStorage.getItem(SESSION_KEY); } catch { return null; }
}
export function setSessionUserId(id: string): void {
  try { localStorage.setItem(SESSION_KEY, id); } catch { /* abaikan */ }
}
export function clearSession(): void {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* abaikan */ }
}
export function getUser(id: string): PublicUser | null {
  const u = users().find((x) => x.id === id);
  return u ? toPublic(u) : null;
}

// ---- daftar & masuk ----
export async function register(input: RegisterInput): Promise<PublicUser> {
  const name = input.name.trim();
  const email = input.email.trim();
  if (name.length < 2) throw new AuthError("Nama minimal 2 karakter.");
  if (!EMAIL_RE.test(email)) throw new AuthError("Format email belum benar.");
  if (!input.phone.trim()) throw new AuthError("Nomor telepon wajib diisi.");
  if (!input.address.trim()) throw new AuthError("Alamat wajib diisi.");
  if (!Number.isInteger(input.age) || input.age < 18 || input.age > 80) throw new AuthError("Umur harus antara 18 dan 80 tahun.");
  if (input.password.length < 8) throw new AuthError("Kata sandi minimal 8 karakter.");
  const list = users();
  if (list.some((u) => norm(u.email) === norm(email))) throw new AuthError("Email ini sudah terdaftar. Silakan masuk.");
  if (list.some((u) => norm(u.name) === norm(name))) throw new AuthError("Nama ini sudah dipakai. Tambahkan nama belakang atau angka.");
  let accountId = "";
  do { accountId = `PK-${Math.floor(10000 + Math.random() * 90000)}`; } while (list.some((u) => u.accountId === accountId));
  const salt = randomHex(8);
  const user: UserRecord = {
    id: `u-${genCode().toLowerCase()}${Date.now().toString(36)}`, accountId, name, email, phone: input.phone.trim(),
    address: input.address.trim(), age: input.age, googleLinked: input.googleLinked, salt, hash: await hashPw(input.password, salt),
  };
  save([...list, user]);
  return toPublic(user);
}

export async function login(name: string, password: string): Promise<PublicUser> {
  const key = norm(name);
  checkLock(key);
  const u = users().find((x) => norm(x.name) === key);
  if (!u || (await hashPw(password, u.salt)) !== u.hash) {
    recordFail(key);
    throw new AuthError("Nama atau kata sandi salah.");
  }
  return toPublic(u);
}

export function loginWithGoogle(email: string): PublicUser {
  const u = users().find((x) => norm(x.email) === norm(email));
  if (!u) throw new AuthError("Akun Google ini belum terdaftar. Daftar dulu dengan akun yang sama.");
  return toPublic(u);
}

// ---- lupa sandi ----
function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  return `${local.slice(0, 1)}${"*".repeat(Math.max(local.length - 1, 2))}@${domain}`;
}

/** Syarat: email harus benar. ID akun boleh diisi; jika diisi harus cocok dengan email tersebut. */
export function requestReset(email: string, accountId?: string): void {
  if (!EMAIL_RE.test(email.trim())) throw new AuthError("Format email belum benar.");
  const u = users().find((x) => norm(x.email) === norm(email));
  if (!u) throw new AuthError("Email tidak ditemukan.");
  if (accountId && accountId.trim() && norm(accountId) !== norm(u.accountId)) {
    throw new AuthError("ID akun tidak cocok dengan email tersebut.");
  }
  try {
    sessionStorage.setItem(RESET_KEY, JSON.stringify({ userId: u.id, email: maskEmail(u.email), exp: Date.now() + RESET_TTL_MS }));
  } catch { throw new AuthError("Browser menolak menyimpan sesi sementara."); }
}

export function readResetTarget(): { email: string } | null {
  try {
    const raw = sessionStorage.getItem(RESET_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as { email: string; exp: number };
    return data.exp > Date.now() ? { email: data.email } : null;
  } catch { return null; }
}

export async function resetPassword(newPassword: string): Promise<void> {
  if (newPassword.length < 8) throw new AuthError("Kata sandi minimal 8 karakter.");
  let userId = "";
  try {
    const data = JSON.parse(sessionStorage.getItem(RESET_KEY) ?? "null") as { userId: string; exp: number } | null;
    if (!data || data.exp < Date.now()) throw new Error();
    userId = data.userId;
  } catch { throw new AuthError("Sesi ganti sandi sudah berakhir. Ulangi dari awal."); }
  if (!users().some((x) => x.id === userId)) throw new AuthError("Akun tidak ditemukan.");
  const salt = randomHex(8);
  const hash = await hashPw(newPassword, salt);
  save(users().map((x) => (x.id === userId ? { ...x, salt, hash } : x)));
  try { sessionStorage.removeItem(RESET_KEY); } catch { /* abaikan */ }
}

// ---- lupa nama ----
export function findByGoogleEmail(email: string): PublicUser {
  const u = users().find((x) => norm(x.email) === norm(email));
  if (!u) throw new AuthError("Tidak ada akun yang terhubung dengan akun Google ini.");
  return toPublic(u);
}
export function findByAccountId(accountId: string): PublicUser {
  const u = users().find((x) => norm(x.accountId) === norm(accountId));
  if (!u) throw new AuthError("ID akun tidak ditemukan.");
  return toPublic(u);
}
export async function findByPassword(password: string): Promise<PublicUser> {
  if (!password) throw new AuthError("Masukkan kata sandi.");
  checkLock("find-by-password");
  const matches: UserRecord[] = [];
  for (const u of users()) if ((await hashPw(password, u.salt)) === u.hash) matches.push(u);
  if (matches.length === 0) { recordFail("find-by-password"); throw new AuthError("Tidak ada akun dengan kata sandi itu."); }
  if (matches.length > 1) throw new AuthError("Kata sandi ini dipakai beberapa akun. Gunakan ID akun atau akun Google.");
  return toPublic(matches[0]);
}

function assertNameFree(list: UserRecord[], name: string, exceptId: string): void {
  if (name.trim().length < 2) throw new AuthError("Nama minimal 2 karakter.");
  if (list.some((u) => u.id !== exceptId && norm(u.name) === norm(name))) throw new AuthError("Nama ini sudah dipakai orang lain.");
}
export function changeName(userId: string, newName: string): PublicUser {
  const list = users();
  assertNameFree(list, newName, userId);
  const next = list.map((u) => (u.id === userId ? { ...u, name: newName.trim() } : u));
  save(next);
  return toPublic(next.find((u) => u.id === userId) as UserRecord);
}

// ---- pengelolaan akun ----
export type ProfilePatch = Partial<Pick<UserRecord, "name" | "email" | "phone" | "address" | "age" | "school" | "subject" | "bio">>;
export function updateProfile(userId: string, patch: ProfilePatch): PublicUser {
  const list = users();
  if (patch.name !== undefined) assertNameFree(list, patch.name, userId);
  if (patch.email !== undefined) {
    if (!EMAIL_RE.test(patch.email)) throw new AuthError("Format email belum benar.");
    if (list.some((u) => u.id !== userId && norm(u.email) === norm(patch.email as string))) throw new AuthError("Email ini sudah dipakai akun lain.");
  }
  if (patch.age !== undefined && (!Number.isInteger(patch.age) || patch.age < 18 || patch.age > 80)) throw new AuthError("Umur harus antara 18 dan 80 tahun.");
  const next = list.map((u) => (u.id === userId ? { ...u, ...patch, name: patch.name?.trim() ?? u.name } : u));
  save(next);
  return toPublic(next.find((u) => u.id === userId) as UserRecord);
}
export async function changePassword(userId: string, current: string, next: string): Promise<void> {
  const u = users().find((x) => x.id === userId);
  if (!u) throw new AuthError("Akun tidak ditemukan.");
  if ((await hashPw(current, u.salt)) !== u.hash) throw new AuthError("Kata sandi saat ini salah.");
  const salt = randomHex(8);
  const hash = await hashPw(next, salt);
  save(users().map((x) => (x.id === userId ? { ...x, salt, hash } : x)));
}
export function deleteAccount(userId: string): void {
  save(users().filter((u) => u.id !== userId));
}
