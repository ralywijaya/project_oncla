import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiArrowRight,
  FiBookOpen,
  FiCheckCircle,
  FiCheckSquare,
  FiEdit2,
  FiEye,
  FiMessageCircle,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
  FiX,
} from "react-icons/fi";

// ==========================================
// DATA PANDUAN
// ==========================================

const langkahTugas = [
  {
    judul: "1. Buat tugas baru",
    isi: "Klik + Buat Tugas (atau Buat Tugas Pertama jika masih kosong). Tugas otomatis dikirim ke kelas yang sedang dibuka.",
  },
  {
    judul: "2. Isi kolom utama",
    isi: "Judul Tugas wajib (maks. 150 karakter) dan Deskripsi wajib diisi. Pilih Jenis Tugas: Kuis, Esai, Jawaban Teks, atau Berkas.",
  },
  {
    judul: "3. Atur link, batas waktu, dan lampiran",
    isi: "Link Tugas wajib untuk Esai (opsional untuk jenis lain) dan harus diawali http:// atau https://. Batas Waktu tugas baru harus di masa depan. Lampiran mendukung pdf, jpg, jpeg, png, doc, docx (maks. 5 file total, 10 MB per file).",
  },
  {
    judul: "4. Simpan dan pantau daftar",
    isi: "Klik Buat Tugas (berubah jadi Menyimpan...). Tiap baris menampilkan status bawaan DRAF, tenggat, jumlah lampiran, dan jumlah pengumpulan. Pakai Muat Ulang untuk menyegarkan data.",
  },
];

const ikonAksiTugas = [
  {
    nama: "Detail Tugas",
    keterangan:
      "Info lengkap, link tugas, kelas penerima, lampiran, dan tombol Edit Tugas.",
    warna: "text-blue-700",
    Ikon: FiEye,
  },
  {
    nama: "Penilaian Tugas",
    keterangan: "Membuka jendela penilaian untuk memeriksa hasil murid.",
    warna: "text-emerald-700",
    Ikon: FiCheckSquare,
  },
  {
    nama: "Chat Tugas",
    keterangan: "Membuka ruang diskusi khusus untuk tugas tersebut.",
    warna: "text-indigo-700",
    Ikon: FiMessageCircle,
  },
  {
    nama: "Edit Tugas",
    keterangan: "Membuka form ubah tugas.",
    warna: "text-amber-600",
    Ikon: FiEdit2,
  },
  {
    nama: "Hapus Tugas",
    keterangan: "Menghapus tugas setelah konfirmasi disetujui.",
    warna: "text-red-600",
    Ikon: FiTrash2,
  },
];

const langkahMateri = [
  {
    judul: "1. Lihat isi dan file materi",
    isi: "Klik Detail pada kartu materi, baca judul dan deskripsi lengkap, lalu klik Buka file materi. Tutup dengan tombol Tutup atau X.",
  },
  {
    judul: "2. Ubah judul atau deskripsi",
    isi: "Klik Edit pada kartu materi. Judul wajib diisi, Deskripsi opsional, lalu klik Simpan (Menyimpan...). File materi tidak diganti dari form ini.",
  },
  {
    judul: "3. Hapus materi dari kelas",
    isi: 'Klik Hapus lalu setujui dialog "Yakin ingin menghapus materi ini?".',
  },
];

const daftarKendala = [
  {
    bagian: "tugas",
    layar: "Judul tugas wajib diisi. / Judul maksimal 150 karakter.",
    penyebab: "Judul kosong atau kepanjangan.",
    solusi: "Isi judul 1–150 karakter.",
  },
  {
    bagian: "tugas",
    layar: "Link wajib diisi untuk Esai.",
    penyebab: "Jenis Esai disimpan tanpa tautan.",
    solusi: "Isi URL tugas.",
  },
  {
    bagian: "tugas",
    layar: "Format link tidak valid.",
    penyebab: "Tautan tidak memakai http:// atau https://.",
    solusi: "Perbaiki awalan tautan.",
  },
  {
    bagian: "tugas",
    layar: "Tenggat harus berada di masa depan.",
    penyebab: "Waktu yang dipilih sudah lewat.",
    solusi: "Pilih tanggal dan jam setelah waktu sekarang.",
  },
  {
    bagian: "tugas",
    layar: "Maksimal 5 file lampiran.",
    penyebab: "Total file lama + baru lebih dari 5.",
    solusi: "Hapus sebagian lampiran dulu.",
  },
  {
    bagian: "tugas",
    layar: "...format file tidak diizinkan.",
    penyebab: "Ekstensi di luar pdf, jpg, jpeg, png, doc, docx.",
    solusi: "Ganti ke format yang didukung.",
  },
  {
    bagian: "tugas",
    layar: "...ukuran file maksimal 10 MB.",
    penyebab: "Ukuran file melewati batas.",
    solusi: "Kompres atau pecah file.",
  },
  {
    bagian: "tugas",
    layar: "Pesan merah + Coba Lagi",
    penyebab: "Daftar tugas gagal dimuat.",
    solusi: "Klik Coba Lagi.",
  },
  {
    bagian: "materi",
    layar: "Belum ada materi",
    penyebab: "Belum ada materi yang dibagikan ke kelas ini.",
    solusi: "Bagikan materi ke kelas ini dari menu pengelolaan materi.",
  },
  {
    bagian: "materi",
    layar: "Judul materi wajib diisi.",
    penyebab: "Kolom judul kosong saat edit.",
    solusi: "Isi judul lalu klik Simpan.",
  },
  {
    bagian: "materi",
    layar: "Gagal memperbarui materi. / Gagal menghapus materi.",
    penyebab: "Gangguan koneksi, izin, atau server.",
    solusi: "Coba ulang beberapa saat lagi.",
  },
];

const checklistAwal = [
  { id: "kode", label: "Salin kode gabung kelas dan bagikan ke murid" },
  {
    id: "tugas",
    label: "Paham batas lampiran (maks. 5 file, 10 MB) dan link Esai",
  },
  {
    id: "materi",
    label:
      "Paham materi dibagikan dari menu materi, bukan tombol tambah di kelas",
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

function TutorialTugasMateriGuru() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id_kelas: idKelasParam } = useParams();

  const idKelasAktif = idKelasParam || location.state?.id_kelas || "";
  const namaKelasAktif = location.state?.nama_kelas || "";
  const dariBuatKelas = Boolean(location.state?.dariBuatKelas);

  // State tab panduan
  const [tabAktif, setTabAktif] = useState("tugas");

  // State filter kendala
  const [kataKunci, setKataKunci] = useState("");
  const [formError, setFormError] = useState({});

  // State checklist kesiapan
  const [selesaiChecklist, setSelesaiChecklist] = useState([]);

  // State loading & notifikasi
  const [isNavigating, setIsNavigating] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // ==========================================
  // FILTER KENDALA
  // ==========================================

  const kendalaTab = daftarKendala.filter((item) => item.bagian === tabAktif);
  const queryBersih = kataKunci.trim().toLowerCase();

  const kendalaTampil = queryBersih
    ? kendalaTab.filter(
        (item) =>
          item.layar.toLowerCase().includes(queryBersih) ||
          item.penyebab.toLowerCase().includes(queryBersih) ||
          item.solusi.toLowerCase().includes(queryBersih)
      )
    : kendalaTab;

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
  // HANDLE CHECKLIST
  // ==========================================

  const handleToggleChecklist = (id) => {
    setSelesaiChecklist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );

    setFormError((prev) => ({ ...prev, checklist: "" }));
    setSubmitError("");
    setSuccessMessage("");
  };

  const handleKonfirmasiPaham = () => {
    setSuccessMessage("");
    setSubmitError("");

    if (selesaiChecklist.length === 0) {
      setFormError({
        checklist: "Centang minimal satu poin persiapan terlebih dahulu.",
      });
      return;
    }

    setFormError({});
    setSuccessMessage(
      `${selesaiChecklist.length} dari ${checklistAwal.length} poin persiapan ditandai selesai.`
    );
  };

  // ==========================================
  // MASUK KE HALAMAN KELAS
  // ==========================================

  const handleMasukKelas = () => {
    setSubmitError("");
    setSuccessMessage("");

    try {
      setIsNavigating(true);

      navigate("/DashboardGuru/KelasGuru");
    } catch (error) {
      console.error("Error navigasi dari tutorial:", error);
      setSubmitError(getErrorMessage(error));
    } finally {
      setIsNavigating(false);
    }
  };

  // ==========================================
  // RENDER TAB TUGAS
  // ==========================================

  const renderPanduanTugas = () => (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {langkahTugas.map((item) => (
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

      {/* Arti 5 ikon aksi */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-base font-semibold text-gray-900">
          Arti 5 tombol ikon di tiap tugas
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {ikonAksiTugas.map((item) => {
            const Ikon = item.Ikon;

            return (
              <div
                key={item.nama}
                className="flex items-start gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3"
              >
                <span
                  className={`rounded-lg border border-gray-200 bg-white p-2 ${item.warna}`}
                >
                  <Ikon aria-hidden="true" className="h-4 w-4" />
                </span>

                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {item.nama}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-gray-600">
                    {item.keterangan}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Batasan edit */}
      <div className="rounded-lg border border-dashed border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        <p className="font-semibold">
          Saat tugas sudah dikumpulkan murid atau kuis sudah dicoba
        </p>
        <p className="mt-1 leading-relaxed text-blue-800">
          Jenis Tugas dan Link Tugas terkunci. Daftar Lampiran Saat Ini tidak
          tampil di form edit, tetapi lampiran baru tetap bisa ditambah selama
          totalnya tidak lebih dari 5 file.
        </p>
      </div>
    </div>
  );

  // ==========================================
  // RENDER TAB MATERI
  // ==========================================

  const renderPanduanMateri = () => (
    <div className="space-y-5">
      <div className="rounded-lg border border-dashed border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        <p className="font-semibold">
          Tidak ada tombol tambah materi di dalam kelas
        </p>
        <p className="mt-1 leading-relaxed text-blue-800">
          Bagikan materi dari menu pembuatan atau pengelolaan materi terlebih
          dahulu, lalu materi akan muncul di halaman Materi Pembelajaran kelas.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {langkahMateri.map((item) => (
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
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Panduan Tugas &amp; Materi Kelas
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              {namaKelasAktif
                ? `Kelas "${namaKelasAktif}" siap dipakai. Pelajari alur tugas dan materi sebelum mulai.`
                : "Alur mengelola tugas dan materi di dalam kelas guru."}
            </p>
          </div>

          <button
            type="button"
            onClick={handleMasukKelas}
            disabled={isNavigating}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{isNavigating ? "Membuka..." : "Masuk ke Kelas"}</span>
            <FiArrowRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        {/* NOTIFIKASI KELAS BARU */}
        {dariBuatKelas && (
          <div className="mb-5 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            <FiCheckCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>
              Kelas berhasil dibuat. Bagikan kode gabung dari daftar kelas, lalu
              kelola tugas dan materi di dalam kelas.
            </span>
          </div>
        )}

        {/* NOTIFIKASI SUKSES */}
        {successMessage && (
          <div className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {successMessage}
          </div>
        )}

        {/* NOTIFIKASI ERROR */}
        {submitError && (
          <div
            role="alert"
            className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            {submitError}
          </div>
        )}

        {/* TAB NAVIGASI */}
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTabAktif("tugas");
              handleResetFilter();
            }}
            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
              tabAktif === "tugas"
                ? "bg-blue-600 text-white shadow-sm"
                : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            <FiCheckSquare aria-hidden="true" className="h-4 w-4" />
            <span>Halaman Tugas</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTabAktif("materi");
              handleResetFilter();
            }}
            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
              tabAktif === "materi"
                ? "bg-blue-600 text-white shadow-sm"
                : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            <FiBookOpen aria-hidden="true" className="h-4 w-4" />
            <span>Materi Pembelajaran</span>
          </button>
        </div>

        {/* ISI PANDUAN */}
        {tabAktif === "tugas" ? renderPanduanTugas() : renderPanduanMateri()}

        {/* CARI KENDALA */}
        <div className="mt-7 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Jika Muncul Kendala ({tabAktif === "tugas" ? "Tugas" : "Materi"}
                )
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Cari pesan yang tampil di layar untuk melihat penyebab dan
                solusinya.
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
                placeholder="Contoh: Esai, 10 MB, DRAF, judul..."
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

        {/* CHECKLIST PERSIAPAN */}
        <div className="mt-7 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">
            Cek Kesiapan Sebelum Mengajar
          </h2>

          <div className="mt-4 space-y-3">
            {checklistAwal.map((item) => (
              <label
                key={item.id}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-800"
              >
                <input
                  type="checkbox"
                  checked={selesaiChecklist.includes(item.id)}
                  onChange={() => handleToggleChecklist(item.id)}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>

          {formError.checklist && (
            <p className="mt-3 text-sm text-red-600">{formError.checklist}</p>
          )}

          <div className="mt-4 flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={handleKonfirmasiPaham}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Simpan Progres
            </button>

            <button
              type="button"
              onClick={handleMasukKelas}
              disabled={isNavigating}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {isNavigating ? "Membuka..." : "Lanjut ke Kelas"}
            </button>
          </div>
        </div>

        {/* KEMBALI */}
        <div className="mt-8 border-t border-gray-200 pt-5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600"
          >
            <FiArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>Kembali ke Daftar Kelas</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default TutorialTugasMateriGuru;
