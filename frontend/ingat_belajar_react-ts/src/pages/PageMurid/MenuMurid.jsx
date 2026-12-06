import { Link } from "react-router-dom";
import useDashboardMurid from "../../costomHook/CostomhookMurid/DashBoardMuridHook";
import {
  FiBookOpen,
  FiFileText,
  FiClock,
  FiCheckCircle,
  FiUsers,
  FiChevronRight,
  FiClipboard,
} from "react-icons/fi";

// ==========================================
// HELPER FORMAT WAKTU, STATUS & PESAN ERROR
// ==========================================

const LABEL_STATUS_PENGUMPULAN = {
  DIKUMPULKAN: "Dikumpulkan",
  TEPAT_WAKTU: "Tepat Waktu",
  TERLAMBAT: "Terlambat",
  REVISI: "Perlu Revisi",
  BELUM_DINILAI: "Menunggu Penilaian",
  MENUNGGU_PENILAIAN: "Menunggu Penilaian",
};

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

const formatTenggatWaktu = (tanggalIso) => {
  if (!tanggalIso) return "Tidak ada batas waktu";

  const tanggal = new Date(tanggalIso);
  if (Number.isNaN(tanggal.getTime())) return "Batas waktu tidak valid";

  return tanggal.toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const formatStatusPengumpulan = (status) => {
  if (!status || typeof status !== "string") return "Dikumpulkan";

  const key = status.trim().toUpperCase();
  if (LABEL_STATUS_PENGUMPULAN[key]) {
    return LABEL_STATUS_PENGUMPULAN[key];
  }

  return key
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (huruf) => huruf.toUpperCase());
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Terjadi kesalahan saat memuat data."
  );
};

// ==========================================
// KOMPONEN UTAMA DASHBOARD MURID
// ==========================================

function MenuMurid() {
  const { dashboard, isLoading, isError, error, refetch } =
    useDashboardMurid();

  const dataStatistik = dashboard?.statistik || {};
  const kelasDiikuti = Array.isArray(dashboard?.kelas_diikuti)
    ? dashboard.kelas_diikuti
    : [];
  const tugasBelumDikerjakan = Array.isArray(
    dashboard?.tugas_belum_dikerjakan
  )
    ? dashboard.tugas_belum_dikerjakan
    : [];
  const aktivitasPengumpulan = Array.isArray(dashboard?.aktivitas_pengumpulan)
    ? dashboard.aktivitas_pengumpulan
    : [];

  // 5 Kartu Statistik Murid
  const statistik = [
    {
      id: 1,
      title: "Kelas Diikuti",
      jumlah: Number(dataStatistik.jumlah_kelas) || 0,
      icon: FiUsers,
      color: "bg-blue-50 text-blue-600",
    },
    {
      id: 2,
      title: "Total Tugas",
      jumlah: Number(dataStatistik.total_tugas) || 0,
      icon: FiFileText,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      id: 3,
      title: "Belum Dikerjakan",
      jumlah: Number(dataStatistik.tugas_belum_dikerjakan) || 0,
      icon: FiClock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      id: 4,
      title: "Sudah Dikerjakan",
      jumlah: Number(dataStatistik.tugas_sudah_dikerjakan) || 0,
      icon: FiCheckCircle,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      id: 5,
      title: "Total Materi",
      jumlah: Number(dataStatistik.total_materi) || 0,
      icon: FiBookOpen,
      color: "bg-sky-50 text-sky-600",
    },
  ];

  // Menu Navigasi Cepat Murid
  const menu = [
    {
      id: 1,
      title: "Semua Materi",
      description: "Lihat seluruh materi dari semua kelas",
      icon: FiBookOpen,
      to: "/DashboardMurid/SemuaMateri",
    },
    {
      id: 2,
      title: "Kelas Saya",
      description: "Gabung dan akses kelas belajar",
      icon: FiUsers,
      to: "/DashboardMurid/KelasMurid",
    },
    {
      id: 3,
      title: "Semua Tugas",
      description: "Kerjakan dan pantau seluruh tugas",
      icon: FiFileText,
      to: "/DashboardMurid/SemuaTugas",
    },
  ];

  const DetailIcon = () => (
    <FiChevronRight aria-hidden="true" className="h-5 w-5" />
  );

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* HEADER */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Murid</h1>
          <p className="mt-2 text-sm text-gray-500">
            Selamat datang! Pantau materi belajar, kerjakan tugas, dan lihat
            perkembangan kelas kamu di sini.
          </p>
        </div>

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
            {menu.map((item) => (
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
            ))}
          </div>
        </section>

        {/* STATISTIK */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Ringkasan</h2>
            <p className="mt-1 text-sm text-gray-500">
              Informasi aktivitas belajar dan tugas kamu.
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

        {/* TUGAS BELUM DIKERJAKAN & AKTIVITAS PENGUMPULAN */}
        <section>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* TUGAS BELUM DIKERJAKAN */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-100 p-5">
                <div>
                  <h2 className="font-semibold text-gray-900">
                    Tugas Belum Dikerjakan
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Tugas dari kelas yang kamu ikuti dan belum dikumpulkan.
                  </p>
                </div>

                <Link
                  to="/DashboardMurid/SemuaTugas"
                  aria-label="Lihat semua tugas"
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-blue-50 hover:text-blue-600"
                >
                  <DetailIcon />
                </Link>
              </div>

              <div className="divide-y divide-gray-100">
                {isLoading ? (
                  <div className="p-8 text-center text-sm text-gray-400">
                    Memuat daftar tugas...
                  </div>
                ) : tugasBelumDikerjakan.length > 0 ? (
                  tugasBelumDikerjakan.slice(0, 5).map((item) => {
                    const judulTugas = item.judul || "Tugas tanpa judul";
                    const labelKelas =
                      Array.isArray(item.daftar_kelas) &&
                      item.daftar_kelas.length > 0
                        ? item.daftar_kelas.join(", ")
                        : item.nama_kelas || "Kelas";

                    return (
                      <div
                        key={item.id_tugas}
                        className="flex items-center justify-between gap-3 p-5 transition hover:bg-gray-50"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                            <FiFileText
                              aria-hidden="true"
                              className="h-5 w-5"
                            />
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3
                                title={judulTugas}
                                className="truncate text-sm font-semibold text-gray-900"
                              >
                                {judulTugas}
                              </h3>
                              <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                                {labelKelas}
                              </span>
                            </div>

                            <p className="mt-1 line-clamp-1 text-xs text-gray-500">
                              {item.deskripsi || "Tidak ada deskripsi tugas."}
                            </p>

                            <p className="mt-1 text-xs text-amber-600">
                              Tenggat: {formatTenggatWaktu(item.tenggat_waktu)}
                            </p>
                          </div>
                        </div>

                        <Link
                          to={`/DashboardMurid/MenuKelasMurid/${item.id_kelas}/PageTugasKelas`}
                          aria-label={`Kerjakan ${judulTugas}`}
                          className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <DetailIcon />
                        </Link>
                      </div>
                    );
                  })
                ) : (
                  <div className="px-5 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <FiCheckCircle aria-hidden="true" className="h-6 w-6" />
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-gray-700">
                      Semua tugas sudah dikerjakan
                    </h3>
                    <p className="mt-1 text-xs text-gray-400">
                      Tidak ada tugas yang tertunda saat ini.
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
                    Riwayat terbaru pengumpulan tugas kamu.
                  </p>
                </div>

                <Link
                  to="/DashboardMurid/SemuaTugas"
                  aria-label="Lihat semua tugas"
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
                ) : aktivitasPengumpulan.length > 0 ? (
                  aktivitasPengumpulan.slice(0, 5).map((item) => {
                    const judulTugas = item.judul_tugas || "Tugas tanpa judul";
                    const sudahDinilai =
                      String(item.status_penilaian || "")
                        .trim()
                        .toUpperCase() === "SUDAH_DINILAI";
                    const terlambat =
                      String(item.status_pengumpulan || "")
                        .trim()
                        .toUpperCase() === "TERLAMBAT";

                    return (
                      <div
                        key={item.id_pengumpulan}
                        className="flex items-center justify-between gap-3 p-5 transition hover:bg-gray-50"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {item.foto_profil ? (
                            <img
                              src={item.foto_profil}
                              alt={`Foto profil ${item.nama_pengguna || "murid"}`}
                              className="h-10 w-10 shrink-0 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                              {item.nama_pengguna?.charAt(0)?.toUpperCase() ||
                                "M"}
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3
                                title={judulTugas}
                                className="truncate text-sm font-semibold text-gray-900"
                              >
                                {judulTugas}
                              </h3>

                              {sudahDinilai ? (
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                                  Sudah Dinilai ({item.nilai ?? "-"})
                                </span>
                              ) : (
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                    terlambat
                                      ? "bg-amber-50 text-amber-700"
                                      : "bg-blue-50 text-blue-700"
                                  }`}
                                >
                                  {formatStatusPengumpulan(
                                    item.status_pengumpulan
                                  )}
                                </span>
                              )}
                            </div>

                            <p className="mt-1 truncate text-xs text-gray-600">
                              Kelas:{" "}
                              <span className="font-medium text-gray-900">
                                {item.nama_kelas || "Kelas tidak diketahui"}
                              </span>
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              Dikumpulkan{" "}
                              {formatWaktuRelatif(item.dikumpulkan_pada)}
                            </p>
                          </div>
                        </div>

                        <Link
                          to={`/DashboardMurid/MenuKelasMurid/${item.id_kelas}/PageTugasKelas`}
                          aria-label={`Detail ${judulTugas}`}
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
                      Tugas yang sudah kamu kumpulkan akan muncul di sini.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* DAFTAR KELAS YANG DIIKUTI */}
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 p-5">
            <div>
              <h2 className="font-semibold text-gray-900">
                Kelas yang Diikuti
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Daftar kelas belajar yang aktif kamu ikuti.
              </p>
            </div>

            <Link
              to="/DashboardMurid/KelasMurid"
              aria-label="Lihat semua kelas"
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
            ) : kelasDiikuti.length > 0 ? (
              kelasDiikuti.map((item) => (
                <div
                  key={item.id_kelas}
                  className="flex items-center justify-between gap-3 p-5 transition hover:bg-gray-50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <FiUsers aria-hidden="true" className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-sm font-semibold text-gray-900">
                          {item.nama_kelas || "Kelas tanpa nama"}
                        </h3>
                        <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                          Pengajar: {item.nama_guru || "Guru"}
                        </span>
                      </div>

                      <p className="mt-1 line-clamp-1 text-xs text-gray-500">
                        {item.deskripsi || "Tidak ada deskripsi kelas."}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/DashboardMurid/MenuKelasMurid/${item.id_kelas}`}
                    aria-label={`Masuk kelas ${item.nama_kelas || ""}`}
                    className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-blue-50 hover:text-blue-600"
                  >
                    <DetailIcon />
                  </Link>
                </div>
              ))
            ) : (
              <div className="px-5 py-12 text-center">
                <h3 className="text-sm font-semibold text-gray-700">
                  Belum bergabung di kelas mana pun
                </h3>
                <p className="mt-1 text-xs text-gray-400">
                  Masuk ke menu Kelas Saya untuk bergabung dengan kode kelas.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default MenuMurid;