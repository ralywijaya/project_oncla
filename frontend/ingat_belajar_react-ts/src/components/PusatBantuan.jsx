import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiArrowRight,
  FiKey,
  FiLock,
  FiMail,
  FiRefreshCw,
  FiSearch,
  FiX,
} from "react-icons/fi";

// ==========================================
// KONFIGURASI MENU AKUN
// ==========================================

const menuAkun = [
  {
    id: "lupa-password",
    judul: "Lupa Password",
    ringkasan: "Reset password lewat 6 digit kode OTP di email.",
    path: "/LupaPassword",
    tombol: "Buka Lupa Password",
    Ikon: FiKey,
  },
  {
    id: "ganti-password",
    judul: "Ganti Password",
    ringkasan: "Ubah password jika masih ingat password saat ini.",
    path: "/GantiPassword",
    tombol: "Buka Ganti Password",
    Ikon: FiLock,
  },
  {
    id: "ganti-email",
    judul: "Ganti Email",
    ringkasan: "Pindah ke email baru dengan verifikasi password.",
    path: "/GantiEmail",
    tombol: "Buka Ganti Email",
    Ikon: FiMail,
  },
];

const routeDiizinkan = menuAkun.map((item) => item.path);

// ==========================================
// DATA PANDUAN PER TOPIK
// ==========================================

const panduanTopik = {
  "lupa-password": {
    judul: "Cara Reset Saat Lupa Password",
    catatan:
      "Kode OTP berlaku 5 menit. Kamu bisa menempel (paste) 6 angka sekaligus ke kotak pertama.",
    langkah: [
      {
        judul: "1. Kirim kode OTP",
        isi: "Isi Email Terdaftar lalu klik Kirim Kode OTP. Tombol berubah menjadi Mengirim Kode OTP... selama proses berjalan.",
      },
      {
        judul: "2. Masukkan 6 digit OTP",
        isi: "Isi 6 kotak angka lalu klik Verifikasi Kode OTP. Tekan Backspace pada kotak kosong untuk mundur ke kotak sebelumnya.",
      },
      {
        judul: "3. Kirim ulang atau ganti email",
        isi: "Tunggu hitung mundur 60 detik untuk klik Kirim Ulang OTP, atau klik Ganti Email jika salah ketik alamat email.",
      },
      {
        judul: "4. Simpan password baru",
        isi: "Isi Password Baru (minimal 6 karakter) dan Konfirmasi Password Baru, pakai Lihat/Sembunyikan bila perlu, lalu klik Simpan Password Baru. Setelah berhasil, halaman pindah ke /login dalam 1,5 detik.",
      },
    ],
  },
  "ganti-password": {
    judul: "Cara Ganti Password",
    catatan:
      "Pakai halaman ini kalau masih ingat password lama. Jika lupa, pindah ke Lupa Password.",
    langkah: [
      {
        judul: "1. Verifikasi akun",
        isi: "Isi Email Akun dan Password Saat Ini.",
      },
      {
        judul: "2. Tentukan password baru",
        isi: "Isi Password Baru (minimal 6 karakter), lalu ketik ulang di Ulangi Password Baru.",
      },
      {
        judul: "3. Simpan dan login ulang",
        isi: "Klik Perbarui Password (berubah menjadi Menyimpan...). Setelah notifikasi muncul, login kembali dengan password baru.",
      },
    ],
  },
  "ganti-email": {
    judul: "Cara Ganti Email",
    catatan:
      "Setelah email berubah, kamu perlu login kembali supaya sesi memakai email baru.",
    langkah: [
      {
        judul: "1. Isi email lama & password",
        isi: "Masukkan Email Saat Ini dan Password Akun untuk verifikasi pemilik akun.",
      },
      {
        judul: "2. Masukkan email baru",
        isi: "Isi Email Baru dengan format email yang aktif dan valid.",
      },
      {
        judul: "3. Simpan dan login ulang",
        isi: "Klik Simpan Email Baru (berubah menjadi Memproses...), lalu login lagi menggunakan email baru.",
      },
    ],
  },
};

const daftarKendala = [
  {
    topik: "lupa-password",
    layar: "Email wajib diisi. / Format email tidak valid.",
    penyebab: "Email kosong atau penulisannya keliru.",
    solusi: "Isi alamat email lengkap, misalnya nama@gmail.com.",
  },
  {
    topik: "lupa-password",
    layar: "Masukkan lengkap 6 digit kode OTP.",
    penyebab: "Ada kotak OTP yang masih kosong.",
    solusi: "Lengkapi 6 angka OTP atau tempel seluruh kode.",
  },
  {
    topik: "lupa-password",
    layar: "Kirim ulang dalam ...d",
    penyebab: "Jeda kirim ulang 60 detik masih berjalan.",
    solusi: "Tunggu sampai hitungan habis, cek folder Spam/Promosi dulu.",
  },
  {
    topik: "lupa-password",
    layar: "Password baru minimal 6 karakter.",
    penyebab: "Password kurang dari 6 karakter.",
    solusi: "Gunakan minimal 6 karakter.",
  },
  {
    topik: "lupa-password",
    layar: "Konfirmasi password tidak cocok.",
    penyebab: "Isi konfirmasi berbeda dari password baru.",
    solusi: "Klik Lihat untuk menyamakan kedua kolom.",
  },
  {
    topik: "ganti-password",
    layar: "Email akun wajib diisi. / Password saat ini wajib diisi.",
    penyebab: "Kolom verifikasi belum diisi.",
    solusi: "Lengkapi email dan password lama.",
  },
  {
    topik: "ganti-password",
    layar: "Password baru minimal 6 karakter.",
    penyebab: "Password baru terlalu pendek.",
    solusi: "Isi minimal 6 karakter.",
  },
  {
    topik: "ganti-password",
    layar: "Konfirmasi password tidak cocok.",
    penyebab: "Kolom Ulangi Password Baru tidak sama.",
    solusi: "Ketik ulang password baru dengan persis.",
  },
  {
    topik: "ganti-email",
    layar: "Email saat ini wajib diisi.",
    penyebab: "Email lama belum diisi.",
    solusi: "Masukkan email yang sekarang dipakai login.",
  },
  {
    topik: "ganti-email",
    layar: "Password wajib diisi untuk verifikasi.",
    penyebab: "Kolom Password Akun kosong.",
    solusi: "Masukkan password akun saat ini.",
  },
  {
    topik: "ganti-email",
    layar: "Format email baru tidak valid.",
    penyebab: "Format email baru salah atau ada spasi berlebih.",
    solusi: "Periksa tanda @ dan domain email baru.",
  },
];

// ==========================================
// HELPER ERROR
// ==========================================

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Terjadi kesalahan. Silakan coba kembali."
  );
};

// ==========================================
// COMPONENT
// ==========================================

function PusatBantuan() {
  const navigate = useNavigate();

  // State topik aktif
  const [topikAktif, setTopikAktif] = useState("lupa-password");

  // State pencarian kendala
  const [kataKunci, setKataKunci] = useState("");
  const [formError, setFormError] = useState({});

  // State loading & notifikasi
  const [navigatingPath, setNavigatingPath] = useState("");
  const [submitError, setSubmitError] = useState("");

  const detailTopik = panduanTopik[topikAktif];
  const kendalaTopik = daftarKendala.filter(
    (item) => item.topik === topikAktif
  );

  const queryBersih = kataKunci.trim().toLowerCase();
  const kendalaTampil = queryBersih
    ? kendalaTopik.filter(
        (item) =>
          item.layar.toLowerCase().includes(queryBersih) ||
          item.penyebab.toLowerCase().includes(queryBersih) ||
          item.solusi.toLowerCase().includes(queryBersih)
      )
    : kendalaTopik;

  // ==========================================
  // HANDLE CARI KENDALA
  // ==========================================

  const handleCariChange = (e) => {
    const { value } = e.target;

    setKataKunci(value);
    setSubmitError("");

    if (value.length > 60) {
      setFormError({ kataKunci: "Kata kunci maksimal 60 karakter." });
      return;
    }

    setFormError({});
  };

  const handleResetFilter = () => {
    setKataKunci("");
    setFormError({});
    setSubmitError("");
  };

  // ==========================================
  // NAVIGASI KE HALAMAN AKUN
  // ==========================================

  const handleBukaHalaman = (path) => {
    setSubmitError("");

    try {
      if (typeof path !== "string" || !routeDiizinkan.includes(path)) {
        setSubmitError("Tujuan halaman tidak valid.");
        return;
      }

      setNavigatingPath(path);
      navigate(path);
    } catch (error) {
      console.error("Error navigasi pusat bantuan:", error);
      setSubmitError(getErrorMessage(error));
    } finally {
      setNavigatingPath("");
    }
  };

  // ==========================================
  // RENDER LANGKAH
  // ==========================================

  const renderPanduanTopik = () => (
    <div className="space-y-5">
      <div className="rounded-lg border border-dashed border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        <p className="font-semibold">{detailTopik.judul}</p>
        <p className="mt-1 leading-relaxed text-blue-800">
          {detailTopik.catatan}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {detailTopik.langkah.map((item) => (
          <div
            key={item.judul}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <h3 className="text-base font-semibold text-gray-900">
              {item.judul}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              {item.isi}
            </p>
          </div>
        ))}
      </div>
    </div>
  );

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        {/* HEADER */}
        <div className="mb-7">
          <h1 className="text-2xl font-bold text-gray-900">
            Pusat Bantuan Akun
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Panduan lupa password, ganti password, dan ganti email akun.
          </p>
        </div>

        {/* NOTIFIKASI ERROR */}
        {submitError && (
          <div
            role="alert"
            className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            {submitError}
          </div>
        )}

        {/* PINTASAN AKSI */}
        <div className="mb-7 grid grid-cols-1 gap-4 md:grid-cols-3">
          {menuAkun.map((item) => {
            const Ikon = item.Ikon;
            const sedangBuka = navigatingPath === item.path;

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Ikon aria-hidden="true" className="h-5 w-5" />
                  </div>

                  <h2 className="mt-4 text-base font-semibold text-gray-900">
                    {item.judul}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-gray-500">
                    {item.ringkasan}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleBukaHalaman(item.path)}
                  disabled={Boolean(navigatingPath)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>{sedangBuka ? "Membuka..." : item.tombol}</span>
                  <FiArrowRight aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* TAB TOPIK */}
        <div className="mb-6 flex flex-wrap gap-2">
          {menuAkun.map((item) => {
            const Ikon = item.Ikon;
            const aktif = topikAktif === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTopikAktif(item.id);
                  handleResetFilter();
                }}
                className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                  aktif
                    ? "bg-blue-600 text-white shadow-sm"
                    : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Ikon aria-hidden="true" className="h-4 w-4" />
                <span>{item.judul}</span>
              </button>
            );
          })}
        </div>

        {/* LANGKAH PANDUAN */}
        {renderPanduanTopik()}

        {/* CARI KENDALA */}
        <div className="mt-7 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Jika Muncul Kendala
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Cari pesan error yang tampil di layar.
              </p>
            </div>

            <button
              type="button"
              onClick={handleResetFilter}
              className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              <FiRefreshCw aria-hidden="true" className="h-4 w-4" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-4">
            <div className="relative">
              <FiSearch
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-gray-400"
              />

              <input
                type="text"
                maxLength={60}
                value={kataKunci}
                onChange={handleCariChange}
                placeholder="Contoh: OTP, 6 karakter, email baru..."
                className={`w-full rounded-lg border bg-gray-50 py-2.5 pl-9 pr-9 text-sm outline-none focus:ring-2 ${
                  formError.kataKunci
                    ? "border-red-500 focus:ring-red-200"
                    : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                }`}
              />

              {kataKunci && (
                <button
                  type="button"
                  onClick={handleResetFilter}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 top-2.5 rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-700"
                >
                  <FiX aria-hidden="true" className="h-4 w-4" />
                </button>
              )}
            </div>

            {formError.kataKunci && (
              <p className="mt-2 text-sm text-red-600">{formError.kataKunci}</p>
            )}
          </div>

          {kendalaTampil.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
              Tidak ada kendala yang cocok dengan kata kunci tersebut.
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-700">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-4 py-3">Yang muncul di layar</th>
                    <th className="px-4 py-3">Penyebab umum</th>
                    <th className="px-4 py-3">Yang perlu dilakukan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {kendalaTampil.map((item) => (
                    <tr key={item.layar}>
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {item.layar}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {item.penyebab}
                      </td>
                      <td className="px-4 py-3 text-gray-700">{item.solusi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* KEMBALI */}
        <div className="mt-8 border-t border-gray-200 pt-5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600"
          >
            <FiArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>Kembali</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default PusatBantuan;
