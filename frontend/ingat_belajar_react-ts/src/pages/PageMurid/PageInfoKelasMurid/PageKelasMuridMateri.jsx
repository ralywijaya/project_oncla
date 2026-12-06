import { useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import { useMateriKelasMurid } from "../../../costomHook/CostomhookMurid/KelasMuridMateri";
import LoadingData from "../../../components/Loading";
import EmptyData from "../../../components/DataKosong";
import ErrorData from "../../../components/Error";
import { FiBookOpen, FiX } from "react-icons/fi";
import ResourceLink from "../../../components/ResourceLink";

const MateriKelasMurid = () => {
  const { id_kelas } = useParams();
  const { kelas } = useOutletContext();

  const { materi, isLoading, isError, error, refetch } =
    useMateriKelasMurid(id_kelas);

  const [detail, setDetail] = useState(null);

  if (isLoading) return <LoadingData />;
  if (isError) return <ErrorData error={error} onRetry={refetch} />;

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Materi Pembelajaran</h2>
        <p className="mt-1 text-sm text-gray-500">
          Materi yang tersedia untuk kelas {kelas?.nama_kelas || "ini"}.
        </p>
      </div>

      {materi.length === 0 ? (
        <EmptyData
          title="Belum ada materi"
          description="Materi yang dibagikan kepada kelas ini akan muncul di sini."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {materi.map((item) => (
            <article
              key={item.id_sasaran_materi || item.id_materi}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                <FiBookOpen aria-hidden="true" className="h-6 w-6" />
              </div>

              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                {item.judul}
              </h3>

              <p className="mt-2 line-clamp-3 min-h-16 text-sm leading-relaxed text-gray-500">
                {item.deskripsi || "Tidak ada deskripsi."}
              </p>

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
                âœ•
              </button>
            </div>

            <h4 className="mt-5 font-semibold text-gray-900">{detail.judul}</h4>
            <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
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
    </section>
  );
};

export default MateriKelasMurid;
