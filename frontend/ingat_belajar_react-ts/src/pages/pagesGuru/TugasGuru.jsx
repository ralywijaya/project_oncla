import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSemuaTugasGuru } from "../../costomHook/SemuaTugasGuruHook";

import LoadingData from "../../components/Loading";
import EmptyData from "../../components/DataKosong";
import ErrorData from "../../components/Error";
import { FiX, FiFileText } from "react-icons/fi";
import ResourceLink from "../../components/ResourceLink";

// ==========================================
// HELPER INTERNAL
// ==========================================

const formatTanggal = (tanggal) => {
  if (!tanggal) return "Tidak ditentukan";
  const parsed = new Date(tanggal);
  if (Number.isNaN(parsed.getTime())) return "Format tanggal tidak valid";

  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatUkuranFile = (bytes) => {
  if (!bytes || Number.isNaN(Number(bytes))) return "";
  const kb = Number(bytes) / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
};

const getStatusBadgeClass = (status) => {
  switch ((status || "").toUpperCase()) {
    case "DIPUBLIKASIKAN":
    case "AKTIF":
      return "bg-green-100 text-green-800";
    case "SELESAI":
      return "bg-gray-100 text-gray-800";
    default:
      return "bg-yellow-100 text-yellow-800";
  }
};

// ==========================================
// COMPONENT HALAMAN SEMUA TUGAS GURU
// ==========================================

const SemuaTugasGuru = () => {
  const navigate = useNavigate();

  // State Filter & Pencarian
  const [filterStatus, setFilterStatus] = useState("");
  const [kataKunci, setKataKunci] = useState("");
  const [searchError, setSearchError] = useState("");

  // State Modal Detail & Error Navigasi
  const [detail, setDetail] = useState(null);
  const [actionError, setActionError] = useState("");

  // Custom Hook
  const { semuaTugas, isLoading, isError, error, refetch } =
    useSemuaTugasGuru(filterStatus);

  // ==========================================
  // VALIDASI INPUT PENCARIAN
  // ==========================================

  const handleSearchChange = (e) => {
    const nilai = e.target.value;

    if (nilai.length > 100) {
      setSearchError("Kata kunci pencarian maksimal 100 karakter.");
      return;
    }

    setSearchError("");
    setKataKunci(nilai);
  };

  // ==========================================
  // NAVIGASI AMAN KE HALAMAN KELOLA TUGAS
  // ==========================================

  const handleKelolaTugas = (id_tugas) => {
    setActionError("");

    if (typeof id_tugas !== "string" || !id_tugas.trim()) {
      setActionError("ID tugas tidak valid. Silakan muat ulang halaman.");
      return;
    }

    navigate(`/DashboardGuru/Tugas/${encodeURIComponent(id_tugas.trim())}`);
  };

  // ==========================================
  // FILTER PENCARIAN LOKAL
  // ==========================================

  const keywordBersih = kataKunci.trim().toLowerCase();

  const tugasTersaring = semuaTugas.filter((item) => {
    if (!keywordBersih) return true;

    const cocokJudul = item.judul?.toLowerCase().includes(keywordBersih);
    const cocokJenis = item.jenis_tugas?.toLowerCase().includes(keywordBersih);
    const cocokKelas = (item.daftar_kelas || []).some((kls) =>
      kls.nama_kelas?.toLowerCase().includes(keywordBersih)
    );

    return cocokJudul || cocokJenis || cocokKelas;
  });

  // ==========================================
  // LOADING & ERROR
  // ==========================================

  if (isLoading) return <LoadingData />;
  if (isError) return <ErrorData error={error} onRetry={refetch} />;

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Semua Tugas yang Dibuat
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Kumpulan seluruh tugas dari semua kelas yang telah Anda buat.
            </p>
          </div>

          <span className="w-fit rounded-full bg-blue-100 px-3.5 py-1.5 text-xs font-semibold text-blue-800">
            {tugasTersaring.length} Tugas
          </span>
        </div>

        {/* NOTIFIKASI ERROR AKSI */}
        {actionError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {actionError}
          </div>
        )}

        {/* FILTER STATUS & PENCARIAN */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
          <div className="flex flex-wrap gap-2">
            {[
              { value: "", label: "Semua Status" },
              { value: "DRAF", label: "Draf" },
              { value: "DIPUBLIKASIKAN", label: "Dipublikasikan" },
              { value: "SELESAI", label: "Selesai" },
            ].map((opsi) => (
              <button
                key={opsi.value || "ALL"}
                type="button"
                onClick={() => setFilterStatus(opsi.value)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  filterStatus === opsi.value
                    ? "bg-blue-700 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {opsi.label}
              </button>
            ))}
          </div>

          <div className="w-full md:w-80">
            <input
              type="text"
              value={kataKunci}
              onChange={handleSearchChange}
              placeholder="Cari judul tugas, jenis, atau kelas..."
              className={`w-full rounded-lg border bg-gray-50 px-3.5 py-2 text-sm text-gray-900 outline-none focus:ring-2 ${
                searchError
                  ? "border-red-500 focus:ring-red-200"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
              }`}
            />
            {searchError && (
              <p className="mt-1 text-xs text-red-600">{searchError}</p>
            )}
          </div>
        </div>

        {/* DAFTAR CARD TUGAS */}
        {tugasTersaring.length === 0 ? (
          <EmptyData
            title="Belum ada tugas"
            description="Tugas yang telah Anda buat akan tampil di sini."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {tugasTersaring.map((item) => (
              <article
                key={item.id_tugas}
                className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                      <FiFileText aria-hidden="true" className="h-6 w-6" />
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                      <span className="rounded-md bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                        {item.jenis_tugas}
                      </span>
                    </div>
                  </div>

                  {/* Badge Kelas Sasaran */}
                  <div className="mt-3 flex flex-wrap gap-1">
                    {(item.daftar_kelas || []).length > 0 ? (
                      item.daftar_kelas.map((kls) => (
                        <span
                          key={kls.id_kelas}
                          className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
                        >
                          {kls.nama_kelas}
                        </span>
                      ))
                    ) : (
                      <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-500">
                        Belum ada kelas sasaran
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-lg font-semibold text-gray-900">
                    {item.judul}
                  </h3>

                  {/* Tanggal Pembuatan & Tenggat */}
                  <div className="mt-1.5 space-y-0.5 text-xs font-medium text-gray-400">
                    <p>Dibuat: {formatTanggal(item.dibuat_pada)}</p>
                    <p>Tenggat: {formatTanggal(item.tenggat_waktu)}</p>
                  </div>

                  <p className="mt-2 line-clamp-3 min-h-16 text-sm leading-relaxed text-gray-500">
                    {item.deskripsi || "Tidak ada deskripsi tugas."}
                  </p>

                  <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-500">
                    <span>Pengumpulan: {item.jumlah_pengumpulan ?? 0} murid</span>
                    <span>Lampiran: {(item.file_tugas || []).length} file</span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-gray-100 pt-4">
                  <button
                    type="button"
                    onClick={() => handleKelolaTugas(item.id_tugas)}
                    className="rounded-lg bg-blue-700 px-3 py-2 text-sm font-medium text-white hover:bg-blue-800"
                  >
                    Kelola
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetail(item)}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Detail
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* MODAL DETAIL TUGAS */}
      {detail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setDetail(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-lg font-bold text-gray-900">Detail Tugas</h3>
              <button
                type="button"
                onClick={() => setDetail(null)}
                aria-label="Tutup modal"
                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusBadgeClass(
                  detail.status
                )}`}
              >
                {detail.status}
              </span>
              <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                {detail.jenis_tugas}
              </span>
              {(detail.daftar_kelas || []).map((kls) => (
                <span
                  key={kls.id_kelas}
                  className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
                >
                  {kls.nama_kelas}
                </span>
              ))}
            </div>

            <h4 className="mt-3 font-semibold text-gray-900">{detail.judul}</h4>
            <p className="mt-1 text-xs text-gray-400">
              Dibuat: {formatTanggal(detail.dibuat_pada)} • Tenggat:{" "}
              {formatTanggal(detail.tenggat_waktu)}
            </p>

            <p className="mt-3 whitespace-pre-wrap text-sm text-gray-600">
              {detail.deskripsi || "Tidak ada deskripsi tugas."}
            </p>

            {detail.link_kuis?.url_kuis && (
              <ResourceLink
                href={detail.link_kuis.url_kuis}
                label="Buka tautan kuis"
                className="mt-4"
              />
            )}

            {(detail.file_tugas || []).length > 0 && (
              <div className="mt-4 space-y-1.5">
                <p className="text-xs font-semibold text-gray-500">
                  Lampiran File Tugas:
                </p>
                {detail.file_tugas.map((file) => {
                  const linkAkses =
                    file.url_file ||
                    (file.alamat_file?.startsWith("http")
                      ? file.alamat_file
                      : "");

                  if (!linkAkses) {
                    return (
                      <p
                        key={file.id_file}
                        className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-500"
                      >
                        {file.nama_file} (Tautan file belum tersedia)
                      </p>
                    );
                  }

                  return (
                    <ResourceLink
                      key={file.id_file}
                      href={linkAkses}
                      name={`${file.nama_file}${
                        file.ukuran_file
                          ? ` (${formatUkuranFile(file.ukuran_file)})`
                          : ""
                      }`}
                    />
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => setDetail(null)}
              className="mt-6 w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SemuaTugasGuru;