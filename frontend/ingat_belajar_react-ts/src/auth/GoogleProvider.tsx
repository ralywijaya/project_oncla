/**
 * AKUN GOOGLE — MODE SIMULASI.
 * Di sini `requestProfile()` menampilkan pemilih akun contoh. Untuk produksi, ganti isinya dengan:
 *   1. Google Identity Services (OAuth 2.0, Client ID dari Google Cloud Console) untuk email + nama.
 *   2. Google People API untuk telepon & alamat, dengan scope
 *      https://www.googleapis.com/auth/user.phonenumbers.read dan
 *      https://www.googleapis.com/auth/user.addresses.read (scope sensitif, perlu verifikasi aplikasi).
 * Telepon/alamat hanya ada jika pengguna mengisinya di akun Google — selalu sediakan isian manual.
 */
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import Avatar from "../components/ui/Avatar";
import Modal from "../components/ui/Modal";

export interface GoogleProfile {
  email: string;
  name: string;
  phone?: string;
  address?: string;
}

const DEMO_GOOGLE_ACCOUNTS: GoogleProfile[] = [
  { email: "rina.wulandari@sekolah.sch.id", name: "Rina Wulandari", phone: "0812-3456-7890", address: "Jl. Pandanaran No. 12, Semarang" },
  { email: "budi.santoso@gmail.com", name: "Budi Santoso", phone: "0857-1122-3344", address: "Jl. Pemuda No. 88, Semarang" },
  { email: "siti.aminah@gmail.com", name: "Siti Aminah" }, // contoh akun tanpa telepon/alamat
];

interface GoogleContextValue {
  requestProfile: () => Promise<GoogleProfile | null>;
}
const GoogleContext = createContext<GoogleContextValue | null>(null);

export function GoogleProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const resolver = useRef<((p: GoogleProfile | null) => void) | null>(null);

  const requestProfile = useCallback(
    () => new Promise<GoogleProfile | null>((resolve) => { resolver.current = resolve; setOpen(true); }),
    []
  );
  function finish(p: GoogleProfile | null) {
    resolver.current?.(p);
    resolver.current = null;
    setOpen(false);
  }

  return (
    <GoogleContext.Provider value={{ requestProfile }}>
      {children}
      {open && (
        <Modal title="Pilih akun Google" onClose={() => finish(null)}>
          <p className="muted small" style={{ marginBottom: "var(--sp-4)" }}>
            Mode simulasi: ini pemilih akun contoh, bukan pop-up Google asli.
          </p>
          <ul className="member-list">
            {DEMO_GOOGLE_ACCOUNTS.map((a) => (
              <li key={a.email}>
                <Avatar name={a.name} />
                <span className="grow">
                  <strong>{a.name}</strong>
                  <br />
                  <span className="muted small">{a.email}</span>
                </span>
                <button type="button" className="btn btn--sm" onClick={() => finish(a)}>Pilih</button>
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </GoogleContext.Provider>
  );
}

export function useGoogle(): GoogleContextValue {
  const ctx = useContext(GoogleContext);
  if (!ctx) throw new Error("useGoogle harus dipakai di dalam <GoogleProvider>");
  return ctx;
}
