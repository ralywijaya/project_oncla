import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FiBookOpen,
  FiFileText,
  FiClock,
  FiCheckCircle,
  FiUsers,
  FiChevronRight,
  FiClipboard,
} from "react-icons/fi";
import {
  useAmbilDashboardGuru,
  useBuatKelas,
} from "../../costomHook/DashBoardGuru";

// ==========================================
// HELPER FORMAT WAKTU & PESAN ERROR
// ==========================================

const formatWaktuRelatif = (tanggalIso) => {
  if (!tanggalIso) return "Waktu tidak diketahui";

  const tanggal = new Date(tanggalIso);
  if (Number.isNaN(tanggal.getTime())) return "Waktu tidak valid";

  const selisihDetik = Math.floor((Date.now() - tanggal.getTime()) / 1000);

  if (selisihDetik < 60) return "Baru saja";

  const selisihMenit = Math.floor(selisihDetik / 60);
  if (selisihMenit < 60) return `${selisihMenit} menit yang lalu`;

  const selisihJam = Math.floor(selisihMenit / 60);
  if (selisihJam < 24) return `${selisihJam} jam yang lalu`;

  const selisihHari = Math.floor(selisihJam / 24);
  if (selisihHari < 7) return `${selisihHari} hari yang lalu`;

  return tanggal.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Terjadi kesalahan saat memuat data."
  );
};

// ==========================================
// KOMPONEN UTAMA DASHBOARD GURU
// ==========================================

function MenuGuru() {
  const {
    data: responseDashboard,
    isLoading,
    isError,
    error,
    refetch,
  } = useAmbilDashboardGuru(10);

  const buatKelasMutation = useBuatKelas();

  // State modal buat kelas cepat
  const [bukaModalKelas, setBukaModalKelas] = useState(false);
  const [formKelas, setFormKelas] = useState({
    nama_kelas: "",
    deskripsi: "",
    maksimal_murid: 40,
  });
  const [errorForm, setErrorForm] = useState({});
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanErrorModal, setPesanErrorModal] = useState("");

  // Ekstrak data dengan fallback aman
  const dataDashboard = responseDashboard?.data || {};
  const dataStatistik = dataDashboard.statistik || {};
  const kelasTerbaru = Array.isArray(dataDashboard.kelas_terbaru)
    ? dataDashboard.kelas_terbaru
    : [];
  const aktivitasMurid = Array.isArray(dataDashboard.aktivitas_murid)
    ? dataDashboard.aktivitas_murid
    : [];

  // Data kartu statistik (key backend tetap jumlah_siswa)
  const statistik = [
    {
      id: 1,
      title: "Jumlah Murid",
      jumlah: Number(dataStatistik.jumlah_siswa) || 0,
      icon: FiUsers,
      color: "bg-blue-50 text-blue-600",
    },
    {
      id: 2,
      title: "Jumlah Kelas",
      jumlah: Number(dataStatistik.jumlah_kelas) || 0,
      icon: FiUsers,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      id: 3,
      title: "Tugas Aktif",
      jumlah: Number(dataStatistik.tugas_aktif) || 0,
      icon: FiFileText,
      color: "bg-sky-50 text-sky-600",
    },
    {
      id: 4,
      title: "Belum Dinilai",
      jumlah: Number(dataStatistik.belum_dinilai) || 0,
      icon: FiClock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      id: 5,
      title: "Sudah Dinilai",
      jumlah: Number(dataStatistik.sudah_dinilai) || 0,
      icon: FiCheckCircle,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  // Data tombol navigasi
  const menu = [
    {
      id: 1,
      title: "Buat Materi",
      description: "Buat materi pembelajaran baru",
      icon: FiBookOpen,
      to: "/DashBoardGuru/KelasGuru",
    },
    {
      id: 2,
      title: "Buat Kelas",
      description: "Kelola kelas dan murid",
      icon: FiUsers,
      aksi: () => {
        setErrorForm({});
        setPesanErrorModal("");
        setBukaModalKelas(true);
      },
    },
    {
      id: 3,
      title: "Buat Tugas",
      description: "Buat tugas untuk murid",
      icon: FiFileText,
      to: "/DashBoardGuru/KelasGuru",
    },
  ];

  // Validasi form buat kelas di frontend
  const validasiFormKelas = () => {
    const errBaru = {};

    if (!formKelas.nama_kelas.trim()) {
      errBaru.nama_kelas = "Nama kelas wajib diisi.";
    } else if (formKelas.nama_kelas.trim().length > 100) {
      errBaru.nama_kelas = "Nama kelas maksimal 100 karakter.";
    }

    const angkaMaks = Number(formKelas.maksimal_murid);
    if (!Number.isInteger(angkaMaks) || angkaMaks <= 0 || angkaMaks > 200) {
      errBaru.maksimal_murid = "Maksimal murid harus antara 1 sampai 200.";
    }

    setErrorForm(errBaru);
    return Object.keys(errBaru).length === 0;
  };

  // Simpan kelas baru (otomatis memperbarui dashboard tanpa reload)
  const handleSimpanKelas = async (e) => {
    e.preventDefault();

    if (buatKelasMutation.isPending) return;
    if (!validasiFormKelas()) return;

    setPesanErrorModal("");

    try {
      await buatKelasMutation.mutateAsync({
        nama_kelas: formKelas.nama_kelas.trim(),
        deskripsi: formKelas.deskripsi.trim() || null,
        maksimal_murid: Number(formKelas.maksimal_murid),
      });

      setFormKelas({
        nama_kelas: "",
        deskripsi: "",
        maksimal_murid: 40,
      });
      setBukaModalKelas(false);
      setPesanSukses("Kelas baru berhasil dibuat dan langsung diperbarui.");
    } catch (err) {
      setPesanErrorModal(getErrorMessage(err));
    }
  };

  const DetailIcon = () => (
    <FiChevronRight aria-hidden="true" className="h-5 w-5" />
  );

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* HEADER */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Guru</h1>
          <p className="mt-2 text-sm text-gray-500">
            Selamat datang! Pantau aktivitas pembelajaran dan kelola kelas kamu
            di sini.
          </p>
        </div>

        {/* NOTIFIKASI SUKSES */}
        {pesanSukses && (
          <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
            <span>{pesanSukses}</span>
            <button
              type="button"
              onClick={() => setPesanSukses("")}
              className="font-semibold text-blue-700 hover:underline"
            >
              Tutup
            </button>
          </div>
        )}

        {/* NOTIFIKASI ERROR API */}
        {isError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{getErrorMessage(error)}</span>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
            >
              Muat Ulang
            </button>
          </div>
        )}

        {/* MENU NAVIGASI */}
        <section>
          <div className="flex flex-wrap gap-3">
            {menu.map((item) =>
              item.aksi ? (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.aksi}
                  className="flex min-w-[180px] flex-1 items-center gap-3 rounded-xl bg-blue-600 p-4 text-left text-white shadow-sm transition hover:bg-blue-700 sm:flex-none"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/15 text-xl">
                    <item.icon aria-hidden="true" className="h-5 w-5" />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                    <p className="mt-1 text-xs text-blue-100">
                      {item.description}
                    </p>
                  </div>
                </button>
              ) : (
                <Link
                  key={item.id}
                  to={item.to}
                  className="flex min-w-[180px] flex-1 items-center gap-3 rounded-xl bg-blue-600 p-4 text-white shadow-sm transition hover:bg-blue-700 sm:flex-none"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/15 text-xl">
                    <item.icon aria-hidden="true" className="h-5 w-5" />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                    <p className="mt-1 text-xs text-blue-100">
                      {item.description}
                    </p>
                  </div>
                </Link>
              )
            )}
          </div>
        </section>

        {/* STATISTIK */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Ringkasan</h2>
            <p className="mt-1 text-sm text-gray-500">
              Informasi aktivitas pembelajaran kamu.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {statistik.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${item.color}`}
                  >
                    <item.icon aria-hidden="true" className="h-6 w-6" />
                  </div>

                  <span className="text-xs font-medium text-gray-400">
                    Statistik
                  </span>
                </div>

                <p className="mt-5 text-sm font-medium text-gray-500">
                  {item.title}
                </p>

                <h3 className="mt-1 text-2xl font-bold text-gray-900">
                  {isLoading ? "..." : item.jumlah}
                </h3>
              </div>
            ))}
          </div>
        </section>

        {/* KELAS TERBARU DAN AKTIVITAS MURID */}
        <section>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* KELAS TERBARU */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-100 p-5">
                <div>
                  <h2 className="font-semibold text-gray-900">
                    Kelas yang Dibuat
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Daftar kelas milik kamu, diurutkan dari yang terbaru.
                  </p>
                </div>

                <Link
                  to="/DashBoardGuru/KelasGuru"
                  aria-label="Detail semua kelas"
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-blue-50 hover:text-blue-600"
                >
                  <DetailIcon />
                </Link>
              </div>

              <div className="divide-y divide-gray-100">
                {isLoading ? (
                  <div className="p-8 text-center text-sm text-gray-400">
                    Memuat daftar kelas...
                  </div>
                ) : kelasTerbaru.length > 0 ? (
                  kelasTerbaru.map((item) => (
                    <div
                      key={item.id_kelas}
                      className="flex items-center justify-between gap-3 p-5 transition hover:bg-gray-50"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                          <FiUsers aria-hidden="true" className="h-5 w-5" />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="truncate text-sm font-semibold text-gray-900">
                              {item.nama_kelas || "Kelas tanpa nama"}
                            </h3>
                            <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                              {item.kode_gabung || "-"}
                            </span>
                          </div>

                          <p className="mt-1 line-clamp-1 text-xs text-gray-500">
                            {item.deskripsi || "Tidak ada deskripsi kelas."}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {item.jumlah_murid ?? 0} /{" "}
                            {item.maksimal_murid ?? 0} murid
                          </p>
                        </div>
                      </div>

                      <Link
                        to={`/DashBoardGuru/Menukelas/${item.id_kelas}/PageTugasKelas`}
                        aria-label={`Detail ${item.nama_kelas || "kelas"}`}
                        className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <DetailIcon />
                      </Link>
                    </div>
                  ))
                ) : (
                  <div className="px-5 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                      <FiUsers aria-hidden="true" className="h-6 w-6" />
                    </div>

                    <h3 className="mt-3 text-sm font-semibold text-gray-700">
                      Belum ada kelas
                    </h3>

                    <p className="mt-1 text-xs text-gray-400">
                      Kelas yang kamu buat akan muncul di sini.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* AKTIVITAS PENGUMPULAN TUGAS MURID */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-100 p-5">
                <div>
                  <h2 className="font-semibold text-gray-900">
                    Aktivitas Pengumpulan Tugas
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Pengumpulan tugas terbaru dari murid.
                  </p>
                </div>

                <Link
                  to="/DashBoardGuru/SemuaTugasGuru"
                  aria-label="Detail semua tugas"
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-blue-50 hover:text-blue-600"
                >
                  <DetailIcon />
                </Link>
              </div>

              <div className="divide-y divide-gray-100">
                {isLoading ? (
                  <div className="p-8 text-center text-sm text-gray-400">
                    Memuat aktivitas pengumpulan tugas...
                  </div>
                ) : aktivitasMurid.length > 0 ? (
                  aktivitasMurid.map((item) => {
                    const namaMurid = item.nama_siswa || "Murid";
                    const judulTugas = item.judul_tugas || "Tugas tanpa judul";
                    const sudahDinilai =
                      String(item.status_penilaian || "")
                        .trim()
                        .toUpperCase() === "SUDAH_DINILAI";

                    return (
                      <div
                        key={item.id_pengumpulan}
                        className="flex items-center justify-between gap-3 p-5 transition hover:bg-gray-50"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {item.foto_profil ? (
                            <img
                              src={item.foto_profil}
                              alt={`Foto profil ${namaMurid}`}
                              className="h-10 w-10 shrink-0 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                              {namaMurid.charAt(0).toUpperCase()}
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="truncate text-sm font-semibold text-gray-900">
                                {namaMurid}
                              </h3>

                              {sudahDinilai ? (
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                                  Sudah Dinilai ({item.nilai ?? "-"})
                                </span>
                              ) : (
                                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700">
                                  Belum Dinilai
                                </span>
                              )}
                            </div>

                            <p
                              title={judulTugas}
                              className="mt-1 truncate text-xs text-gray-600"
                            >
                              Mengumpulkan tugas{" "}
                              <span className="font-medium text-gray-900">
                                {judulTugas}
                              </span>
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              {formatWaktuRelatif(item.dikumpulkan_pada)}
                            </p>
                          </div>
                        </div>

                        <Link
                          to={`/DashBoardGuru/Menukelas/${item.id_kelas}/PageTugasKelas`}
                          aria-label={`Detail tugas ${judulTugas}`}
                          className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <DetailIcon />
                        </Link>
                      </div>
                    );
                  })
                ) : (
                  <div className="px-5 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                      <FiClipboard aria-hidden="true" className="h-6 w-6" />
                    </div>

                    <h3 className="mt-3 text-sm font-semibold text-gray-700">
                      Belum ada aktivitas pengumpulan
                    </h3>

                    <p className="mt-1 text-xs text-gray-400">
                      Pengumpulan tugas terbaru dari murid akan muncul di sini.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* MODAL BUAT KELAS CEPAT */}
      {bukaModalKelas && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={() => setBukaModalKelas(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-gray-900">Buat Kelas Baru</h3>
            <p className="mt-1 text-xs text-gray-500">
              Kelas yang dibuat akan langsung tampil di dashboard tanpa perlu
              memuat ulang halaman.
            </p>

            {pesanErrorModal && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {pesanErrorModal}
              </div>
            )}

            <form onSubmit={handleSimpanKelas} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Nama Kelas <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formKelas.nama_kelas}
                  onChange={(e) => {
                    setFormKelas((prev) => ({
                      ...prev,
                      nama_kelas: e.target.value,
                    }));
                    setErrorForm((prev) => ({ ...prev, nama_kelas: "" }));
                  }}
                  placeholder="Contoh: Pemrograman Web XI RPL"
                  className={`w-full rounded-lg border bg-gray-50 p-2.5 text-sm outline-none focus:ring-2 ${
                    errorForm.nama_kelas
                      ? "border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                  }`}
                />
                {errorForm.nama_kelas && (
                  <p className="mt-1 text-xs text-red-600">
                    {errorForm.nama_kelas}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Deskripsi
                </label>
                <textarea
                  rows="3"
                  value={formKelas.deskripsi}
                  onChange={(e) =>
                    setFormKelas((prev) => ({
                      ...prev,
                      deskripsi: e.target.value,
                    }))
                  }
                  placeholder="Deskripsi singkat kelas (opsional)"
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Maksimal Murid <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="200"
                  value={formKelas.maksimal_murid}
                  onChange={(e) => {
                    setFormKelas((prev) => ({
                      ...prev,
                      maksimal_murid: e.target.value,
                    }));
                    setErrorForm((prev) => ({ ...prev, maksimal_murid: "" }));
                  }}
                  className={`w-full rounded-lg border bg-gray-50 p-2.5 text-sm outline-none focus:ring-2 ${
                    errorForm.maksimal_murid
                      ? "border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                  }`}
                />
                {errorForm.maksimal_murid && (
                  <p className="mt-1 text-xs text-red-600">
                    {errorForm.maksimal_murid}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBukaModalKelas(false)}
                  disabled={buatKelasMutation.isPending}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={buatKelasMutation.isPending}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {buatKelasMutation.isPending
                    ? "Menyimpan..."
                    : "Simpan Kelas"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MenuGuru;
