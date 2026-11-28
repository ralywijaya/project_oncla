import { NavLink, Outlet, useNavigate, useParams } from "react-router-dom";
import useKelasGuru from "../../../costomHook/KelasGuru";
// ==========================================
// MENU KELAS - LAYOUT INDUK
// ==========================================

const MenuKelasMurid = ({ children }) => {
  const { id_kelas } = useParams();
  const navigate = useNavigate();

  const {
    kelas,
    isLoading,
    isError,
    error,
  } = useKelasGuru();

  // Cari kelas berdasarkan ID dari URL
  const kelasAktif = kelas.find(
    (item) => item.id_kelas === id_kelas
  );

  // ==========================================
  // LOADING
  // ==========================================

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-700">
        <h2 className="font-semibold">Gagal mengambil data kelas</h2>
        <p className="mt-1 text-sm">
          {error?.response?.data?.message ||
            error?.message ||
            "Terjadi kesalahan."}
        </p>
      </div>
    );
  }

  // ==========================================
  // KELAS TIDAK DITEMUKAN
  // ==========================================

  if (!kelasAktif) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6 text-center">
        <h2 className="text-lg font-semibold text-gray-800">
          Kelas tidak ditemukan
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Data kelas tidak tersedia atau kelas sudah tidak ada.
        </p>

        <button
          onClick={() => navigate("/guru/kelas")}
          className="mt-4 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
        >
          Kembali ke Daftar Kelas
        </button>
      </div>
    );
  }

  // ==========================================
  // NAVBAR MENU
  // ==========================================

  const menu = [
    {
      label: "Murid",
      path: "PageDaftarMurid",
    },
    {
      label: "Tugas",
      path: "PageTugasKelas",
    },
    {
      label: "Materi",
      path: "PageMateriKelas",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:p-6">

      {/* ======================================
          TOMBOL KEMBALI
      ====================================== */}

      <button
        onClick={() => navigate("/guru/kelas")}
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-blue-700"
      >
        <span className="text-xl">←</span>
        Kembali ke Daftar Kelas
      </button>

      {/* ======================================
          INFORMASI KELAS
      ====================================== */}

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">

          <div>
            <span className="mb-2 inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
              Kelas Guru
            </span>

            <h1 className="text-2xl font-bold text-gray-900">
              {kelasAktif.nama_kelas}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-500">
              {kelasAktif.deskripsi || "Belum ada deskripsi kelas."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-56">

            <div className="rounded-lg bg-blue-50 p-3">
              <p className="text-xs text-gray-500">
                Maksimal Murid
              </p>
              <p className="mt-1 text-xl font-bold text-blue-700">
                {kelasAktif.maksimal_murid ?? 200}
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 p-3">
              <p className="text-xs text-gray-500">
                Kode Kelas
              </p>
              <p className="mt-1 break-all text-sm font-bold text-gray-800">
                {kelasAktif.kode_gabung}
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* ======================================
          NAVBAR
      ====================================== */}

      <div className="border-b border-gray-200">

        <nav className="-mb-px flex gap-6 overflow-x-auto">

          {menu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `whitespace-nowrap border-b-2 px-2 py-3 text-sm font-medium transition ${
                  isActive
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

        </nav>
      </div>

      {/* ======================================
          KONTEN CHILDREN / OUTLET
      ====================================== */}

      <div className="min-h-[400px]">
        {children ?? <Outlet context={{ kelas: kelasAktif }} />}
      </div>

    </div>
  );
};

export default MenuKelasMurid;


