import { useState } from "react";
import ResourceLink from "../../components/ResourceLink";
import { FiBookOpen, FiX } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useSemuaMateriMurid } from "../../costomHook/CostomhookMurid/KelasMuridMateri";

import LoadingData from "../../components/Loading";
import EmptyData from "../../components/DataKosong";
import ErrorData from "../../components/Error";

const SemuaMateriMurid = () => {
  const navigate = useNavigate();
  const { semuaMateri, isLoading, isError, error, refetch } =
    useSemuaMateriMurid();

  const [detail, setDetail] = useState(null);

  if (isLoading) return <LoadingData />;
  if (isError) return <ErrorData error={error} onRetry={refetch} />;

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
              Kumpulan seluruh materi dari semua kelas yang kamu ikuti.
            </p>
          </div>

          <span className="w-fit rounded-full bg-blue-100 px-3.5 py-1.5 text-xs font-semibold text-blue-800">
            {semuaMateri.length} Materi
          </span>
        </div>

        {/* DAFTAR CARD MATERI */}
        {semuaMateri.length === 0 ? (
          <EmptyData
            title="Belum ada materi"
            description="Materi dari kelas yang kamu ikuti akan tampil di sini."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {semuaMateri.map((item) => (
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
                      {(item.daftar_kelas || []).map((namaKelas, idx) => (
                        <span
                          key={idx}
                          className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
                        >
                          {namaKelas}
                        </span>
                      ))}
                    </div>
                  </div>

                  <h3 className="mt-4 text-lg font-semibold text-gray-900">
                    {item.judul}
                  </h3>

                  <p className="mt-1 text-xs font-medium text-gray-400">
                    Pengajar: {item.nama_guru}
                  </p>

                  <p className="mt-2 line-clamp-3 min-h-16 text-sm leading-relaxed text-gray-500">
                    {item.deskripsi || "Tidak ada deskripsi."}
                  </p>
                </div>

                <div className="mt-5 border-t border-gray-100 pt-4">
                  <button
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
                onClick={() => setDetail(null)}
                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
              >
                X
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {(detail.daftar_kelas || []).map((namaKelas, idx) => (
                <span
                  key={idx}
                  className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
                >
                  {namaKelas}
                </span>
              ))}
            </div>

            <h4 className="mt-3 font-semibold text-gray-900">{detail.judul}</h4>
            <p className="mt-1 text-xs text-gray-400">
              Pengajar: {detail.nama_guru}
            </p>

            <p className="mt-3 whitespace-pre-wrap text-sm text-gray-600">
              {detail.deskripsi || "Tidak ada deskripsi."}
            </p>

            <div className="mt-4">
              <ResourceLink
                href={detail.alamat_file}
                name={detail.nama_file}
                label="Buka file materi"
              />
            </div>

            <button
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

export default SemuaMateriMurid;
