import { useState } from "react";
import { useSemuaMateriGuru } from "../../costomHook/SemuaMateriGuru";

import LoadingData from "../../components/Loading";
import EmptyData from "../../components/DataKosong";
import ErrorData from "../../components/Error";
import ResourceLink from "../../components/ResourceLink";
import { FiBookOpen, FiX } from "react-icons/fi";

// ==========================================
// HELPER INTERNAL
// ==========================================

const formatTanggal = (tanggal) => {
  if (!tanggal) return "Tidak diketahui";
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

// ==========================================
// COMPONENT HALAMAN SEMUA MATERI GURU
// ==========================================

const SemuaMateriGuru = () => {
  // Custom Hook
  const { semuaMateri, isLoading, isError, error, refetch } =
    useSemuaMateriGuru();

  // State Pencarian & Modal Detail
  const [kataKunci, setKataKunci] = useState("");
  const [searchError, setSearchError] = useState("");
  const [detail, setDetail] = useState(null);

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
  // FILTER PENCARIAN LOKAL
  // ==========================================

  const keywordBersih = kataKunci.trim().toLowerCase();

  const materiTersaring = semuaMateri.filter((item) => {
    if (!keywordBersih) return true;

    const cocokJudul = item.judul?.toLowerCase().includes(keywordBersih);
    const cocokJenis = item.jenis_file?.toLowerCase().includes(keywordBersih);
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

  const linkFileDetail =
    detail?.url_file ||
    (detail?.alamat_file?.startsWith("http") ? detail.alamat_file : "");

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Semua Materi Pembelajaran
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Kumpulan seluruh materi pembelajaran yang telah Anda buat.
            </p>
          </div>

          <span className="w-fit rounded-full bg-blue-100 px-3.5 py-1.5 text-xs font-semibold text-blue-800">
            {materiTersaring.length} Materi
          </span>
        </div>

        {/* INPUT PENCARIAN */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <p className="text-xs font-medium text-gray-500">
            Menampilkan {materiTersaring.length} dari {semuaMateri.length} materi
          </p>

          <div className="w-full sm:w-80">
            <input
              type="text"
              value={kataKunci}
              onChange={handleSearchChange}
              placeholder="Cari judul materi, jenis file, atau kelas..."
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

        {/* DAFTAR CARD MATERI */}
        {materiTersaring.length === 0 ? (
          <EmptyData
            title="Belum ada materi"
            description="Materi yang telah Anda buat akan tampil di sini."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {materiTersaring.map((item) => (
              <article
                key={item.id_materi}
                className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                      <FiBookOpen aria-hidden="true" className="h-6 w-6" />
                    </div>

                    <div className="flex flex-wrap justify-end gap-1">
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
                          Belum dibagikan ke kelas
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-4 text-lg font-semibold text-gray-900">
                    {item.judul}
                  </h3>

                  <p className="mt-1 text-xs font-medium text-gray-400">
                    Dibuat: {formatTanggal(item.dibuat_pada)}
                    {item.jenis_file ? ` • Format: ${item.jenis_file}` : ""}
                  </p>

                  <p className="mt-2 line-clamp-3 min-h-16 text-sm leading-relaxed text-gray-500">
                    {item.deskripsi || "Tidak ada deskripsi."}
                  </p>
                </div>

                <div className="mt-5 border-t border-gray-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setDetail(item)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Detail
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* MODAL DETAIL MATERI */}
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
              <h3 className="text-lg font-bold text-gray-900">Detail Materi</h3>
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
              {(detail.daftar_kelas || []).map((kls) => (
                <span
                  key={kls.id_kelas}
                  className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
                >
                  {kls.nama_kelas}
                </span>
              ))}
              {detail.jenis_file && (
                <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                  {detail.jenis_file}
                </span>
              )}
            </div>

            <h4 className="mt-3 font-semibold text-gray-900">{detail.judul}</h4>
            <p className="mt-1 text-xs text-gray-400">
              Dibuat pada: {formatTanggal(detail.dibuat_pada)}
            </p>

            <p className="mt-3 whitespace-pre-wrap text-sm text-gray-600">
              {detail.deskripsi || "Tidak ada deskripsi."}
            </p>

            {linkFileDetail && (
              <div className="mt-4">
                <ResourceLink
                  href={linkFileDetail}
                  name={detail.nama_file || detail.judul}
                  label="Buka file materi"
                />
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

export default SemuaMateriGuru;