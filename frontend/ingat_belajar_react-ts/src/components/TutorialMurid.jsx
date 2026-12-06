import { useState } from "react";
import {
  FiBookOpen,
  FiCheckSquare,
  FiFileText,
  FiMessageSquare,
  FiRefreshCw,
  FiSearch,
  FiX,
} from "react-icons/fi";

// ==========================================
// DATA PANDUAN MURID
// ==========================================

const tabMenu = [
  { id: "kelas", label: "Kelas Saya", Ikon: FiBookOpen },
  { id: "tugas", label: "Tugas Kelas", Ikon: FiCheckSquare },
  { id: "materi", label: "Materi Pembelajaran", Ikon: FiFileText },
];

const panduanPerTab = {
  kelas: {
    ringkasan:
      "Dipakai untuk bergabung ke kelas dengan kode dari guru, menyalin kode kelas, melihat detail, dan membuka kelas.",
    catatanJudul: "Format kode kelas otomatis huruf besar",
    catatanIsi:
      "Saat mengetik di kolom Kode Kelas, huruf kecil otomatis berubah menjadi kapital. Kode hanya menerima huruf dan angka, maksimal 20 karakter.",
    langkah: [
      {
        judul: "1. Buka form gabung kelas",
        isi: 'Klik + Gabung Kelas di kanan atas. Jika belum ikut kelas mana pun, layar menampilkan tulisan "Belum bergabung di kelas mana pun".',
      },
      {
        judul: "2. Masukkan kode dari guru",
        isi: "Isi Kode Kelas (contoh: A1B2C3), lalu klik Gabung Kelas. Selama diproses, tombol berubah menjadi Memproses.... Klik Batal kalau tidak jadi.",
      },
      {
        judul: "3. Baca info kartu & salin kode",
        isi: "Tiap kartu menampilkan status Tergabung, nama pengajar, deskripsi, kapasitas murid, dan kotak KODE KELAS. Klik Salin untuk menyalin kode (notifikasi muncul 3 detik).",
      },
      {
        judul: "4. Cek detail atau buka kelas",
        isi: "Klik Detail untuk melihat deskripsi utuh dan info pengajar; tutup lewat Tutup, X, atau area gelap di luar kotak. Klik Masuk Kelas untuk membuka isi kelas.",
      },
    ],
  },
  tugas: {
    ringkasan:
      "Dipakai untuk membaca soal, mengirim jawaban teks atau file, berdiskusi per tugas, dan memantau nilai.",
    catatanJudul: "Aturan kirim ulang jawaban",
    catatanIsi:
      "Tombol Hapus Pengumpulan hanya muncul jika tugas sudah dikerjakan dan belum dinilai guru. Setelah nilai masuk, jawaban tidak bisa dihapus lagi.",
    langkah: [
      {
        judul: "1. Pahami status tugas",
        isi: "Tiap baris berstatus Belum Dikerjakan, Sudah Dikerjakan, atau Sudah Dinilai lengkap dengan angkanya. Pakai Muat Ulang di kanan atas untuk menyegarkan daftar.",
      },
      {
        judul: "2. Cek soal, link, dan nilai",
        isi: "Klik Detail untuk membaca deskripsi penuh, tautan tugas/kuis, lampiran dari guru, jawaban yang sudah dikirim, nilai, serta umpan balik guru.",
      },
      {
        judul: "3. Kerjakan & kumpulkan",
        isi: "Klik Kerjakan Tugas, lalu isi Jawaban Teks dan/atau unggah lampiran (pdf, jpg, jpeg, png, doc, docx; maks. 3 file, 10 MB per file). Klik Kumpulkan Tugas (Mengunggah File... lalu Mengirim...).",
      },
      {
        judul: "4. Hapus pengumpulan bila perlu",
        isi: "Sebelum dinilai, klik Hapus Pengumpulan lalu setujui konfirmasi jika ingin mengganti jawaban. Setelah terhapus, kirim ulang lewat Kerjakan Tugas.",
      },
    ],
  },
  materi: {
    ringkasan:
      "Dipakai untuk membaca materi yang dibagikan guru ke kelas. Murid hanya bisa melihat dan membuka file, tidak mengubah atau menghapus.",
    catatanJudul: "Materi masih kosong?",
    catatanIsi:
      'Murid tidak menambahkan materi sendiri. Kalau tertulis "Belum ada materi", tunggu guru membagikan materi ke kelas ini.',
    langkah: [
      {
        judul: "1. Pilih kartu materi",
        isi: "Lihat judul dan ringkasan deskripsi pada daftar kartu materi kelas.",
      },
      {
        judul: "2. Buka detail materi",
        isi: "Klik Detail pada kartu untuk membaca judul dan deskripsi secara utuh.",
      },
      {
        judul: "3. Buka lampiran & tutup",
        isi: "Klik Buka file materi untuk membuka dokumen/file dari guru. Tutup jendela lewat tombol Tutup atau klik area gelap di luar kotak.",
      },
    ],
  },
};

const aturanDiskusiTugas = [
  {
    judul: "Balas pesan tertentu",
    isi: "Klik ikon balas pada pesan untuk mengutipnya. Klik tanda silang di banner balasan kalau batal membalas.",
  },
  {
    judul: "Kenali pengirim",
    isi: "Pesan guru ditandai label Guru, sedangkan pesanmu ditandai label Anda.",
  },
  {
    judul: "Hapus pesan sendiri",
    isi: "Ikon tempat sampah hanya tampil pada pesan milikmu. Konfirmasi lewat Ya, Hapus atau Batal.",
  },
];

const daftarKendala = [
  {
    tab: "kelas",
    layar: "Kode kelas wajib diisi.",
    penyebab: "Kolom kode kelas masih kosong.",
    solusi: "Masukkan kode kelas yang dibagikan guru.",
  },
  {
    tab: "kelas",
    layar: "Kode kelas maksimal 20 karakter.",
    penyebab: "Teks yang dimasukkan terlalu panjang.",
    solusi: "Periksa ulang kode dari guru tanpa tambahan teks lain.",
  },
  {
    tab: "kelas",
    layar: "Kode kelas hanya boleh berisi huruf dan angka.",
    penyebab: "Ada spasi atau simbol di dalam kode.",
    solusi: "Hapus spasi dan simbol, sisakan huruf dan angka saja.",
  },
  {
    tab: "kelas",
    layar: "Gagal menyalin kode. Silakan salin secara manual.",
    penyebab: "Browser membatasi akses clipboard.",
    solusi: "Blok kode di kotak KODE KELAS lalu salin manual.",
  },
  {
    tab: "kelas",
    layar: "ID kelas tidak valid... / Gagal membuka kelas...",
    penyebab: "Data kelas belum sinkron.",
    solusi: "Muat ulang halaman lalu buka kelas lagi.",
  },
  {
    tab: "kelas",
    layar: "Pesan merah + Coba Lagi",
    penyebab: "Daftar kelas gagal dimuat.",
    solusi: "Klik Coba Lagi saat koneksi sudah stabil.",
  },
  {
    tab: "tugas",
    layar: "Silakan isi jawaban teks atau unggah minimal 1 file lampiran.",
    penyebab: "Form dikumpulkan dalam keadaan kosong.",
    solusi: "Tulis jawaban teks atau pilih minimal 1 file.",
  },
  {
    tab: "tugas",
    layar: "Maksimal 3 file lampiran jawaban.",
    penyebab: "File yang dipilih lebih dari 3.",
    solusi: "Hapus sebagian file hingga tersisa maksimal 3.",
  },
  {
    tab: "tugas",
    layar: "...format file tidak diizinkan.",
    penyebab: "Ekstensi di luar pdf, jpg, jpeg, png, doc, docx.",
    solusi: "Ubah file ke salah satu format yang didukung.",
  },
  {
    tab: "tugas",
    layar: "...ukuran maksimal 10 MB.",
    penyebab: "Ukuran satu file melebihi 10 MB.",
    solusi: "Kompres file atau kecilkan resolusi gambar.",
  },
  {
    tab: "tugas",
    layar: "Pesan tidak boleh kosong.",
    penyebab: "Kolom diskusi kosong atau hanya berisi spasi.",
    solusi: "Ketik pertanyaan atau tanggapan sebelum mengirim.",
  },
  {
    tab: "tugas",
    layar: "Tombol Hapus Pengumpulan tidak muncul",
    penyebab: "Tugas belum dikerjakan atau sudah dinilai guru.",
    solusi: "Cek status tugas; jawaban yang sudah dinilai terkunci.",
  },
  {
    tab: "tugas",
    layar: "Pesan merah + Coba Lagi",
    penyebab: "Daftar tugas gagal dimuat.",
    solusi: "Klik Coba Lagi untuk memuat ulang.",
  },
  {
    tab: "materi",
    layar: "Belum ada materi",
    penyebab: "Guru belum membagikan materi ke kelas ini.",
    solusi: "Cek lagi nanti setelah guru membagikan materi.",
  },
  {
    tab: "materi",
    layar: "Tampilan gagal memuat materi",
    penyebab: "Gangguan koneksi atau server.",
    solusi: "Klik tombol coba lagi pada tampilan error.",
  },
];

const checklistMurid = [
  { id: "kode", label: "Siapkan kode kelas (huruf & angka) dari guru" },
  {
    id: "lampiran",
    label: "Ingat batas lampiran jawaban: maks. 3 file, 10 MB per file",
  },
  {
    id: "nilai",
    label:
      "Cek ulang jawaban sebelum guru menilai karena pengumpulan akan terkunci",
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

function TutorialMurid({ isLoading = false, isError = false, error = null }) {
  // State tab panduan
  const [tabAktif, setTabAktif] = useState("kelas");

  // State pencarian kendala
  const [kataKunci, setKataKunci] = useState("");
  const [formError, setFormError] = useState({});

  // State checklist mandiri
  const [selesaiChecklist, setSelesaiChecklist] = useState([]);

  // State notifikasi
  const [successMessage, setSuccessMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  const kontenTab = panduanPerTab[tabAktif];
  const kendalaTab = daftarKendala.filter((item) => item.tab === tabAktif);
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
  // HANDLE PENCARIAN KENDALA
  // ==========================================

  const handleCariChange = (e) => {
    const { value } = e.target;

    setKataKunci(value);
    setSubmitError("");

    if (value.length > 60) {
      setFormError({ kataKunci: "Kata kunci maksimal 60 karakter." });
      return;
    }

    setFormError((prev) => ({ ...prev, kataKunci: "" }));
  };

  const handleResetFilter = () => {
    setKataKunci("");
    setFormError((prev) => ({ ...prev, kataKunci: "" }));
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

  const handleCekKesiapan = (e) => {
    e.preventDefault();
    setSuccessMessage("");
    setSubmitError("");

    if (selesaiChecklist.length === 0) {
      setFormError((prev) => ({
        ...prev,
        checklist: "Centang minimal satu poin terlebih dahulu.",
      }));
      return;
    }

    setFormError((prev) => ({ ...prev, checklist: "" }));
    setSuccessMessage(
      `${selesaiChecklist.length} dari ${checklistMurid.length} poin sudah ditandai.`
    );
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <p className="text-sm text-gray-500">Memuat panduan murid...</p>
      </div>
    );
  }

  // ==========================================
  // ERROR AMBIL DATA
  // ==========================================

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-gray-50 px-4">
        <p className="text-center text-sm text-red-600">
          {getErrorMessage(error)}
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        {/* HEADER */}
        <div className="mb-7">
          <h1 className="text-2xl font-bold text-gray-900">
            Panduan Belajar Murid
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Cara bergabung ke kelas, mengumpulkan tugas, berdiskusi, dan membuka
            materi.
          </p>
        </div>

        {/* NOTIFIKASI SUKSES */}
        {successMessage && (
          <div
            role="status"
            className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700"
          >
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
          {tabMenu.map((item) => {
            const Ikon = item.Ikon;
            const aktif = tabAktif === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTabAktif(item.id);
                  handleResetFilter();
                }}
                className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                  aktif
                    ? "bg-blue-600 text-white shadow-sm"
                    : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Ikon aria-hidden="true" className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* RINGKASAN & LANGKAH */}
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-gray-600">
            {kontenTab.ringkasan}
          </p>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {kontenTab.langkah.map((item) => (
              <div
                key={item.judul}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <h2 className="text-base font-semibold text-gray-900">
                  {item.judul}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {item.isi}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-dashed border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
            <p className="font-semibold">{kontenTab.catatanJudul}</p>
            <p className="mt-1 leading-relaxed text-blue-800">
              {kontenTab.catatanIsi}
            </p>
          </div>

          {/* ATURAN DISKUSI KHUSUS TAB TUGAS */}
          {tabAktif === "tugas" && (
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <FiMessageSquare
                  aria-hidden="true"
                  className="h-4 w-4 text-blue-600"
                />
                <h2 className="text-base font-semibold text-gray-900">
                  Cara memakai Ruang Diskusi Tugas
                </h2>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                {aturanDiskusiTugas.map((item) => (
                  <div
                    key={item.judul}
                    className="rounded-lg border border-gray-200 bg-gray-50 p-3.5"
                  >
                    <p className="text-sm font-semibold text-gray-900">
                      {item.judul}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-gray-600">
                      {item.isi}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* CARI KENDALA */}
        <div className="mt-7 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Jika Muncul Kendala
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Cari pesan yang muncul di layar untuk melihat penyebab dan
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
                placeholder="Contoh: kode, 3 file, 10 MB, dinilai..."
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

        {/* CHECKLIST MANDIRI */}
        <form
          onSubmit={handleCekKesiapan}
          className="mt-7 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-gray-900">
            Cek Kesiapan Sebelum Mulai
          </h2>

          <div className="mt-4 space-y-3">
            {checklistMurid.map((item) => (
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

          <div className="mt-4 flex justify-end border-t border-gray-100 pt-4">
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Simpan Ceklis
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TutorialMurid;
