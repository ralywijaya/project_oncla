import { useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import useMateriKelas from "../../../costomHook/MaterKelasGuru";

import LoadingData from "../../../components/Loading";
import EmptyData from "../../../components/DataKosong";
import ErrorData from "../../../components/Error";
import { FiBookOpen, FiX } from "react-icons/fi";
import ResourceLink from "../../../components/ResourceLink";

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
// KOMPONEN UTAMA
// ==========================================

const MateriKelas = () => {
  const { id_kelas } = useParams();
  const { kelas } = useOutletContext();

  const {
    materi,
    isLoading,
    isError,
    error,
    refetch,
    editMateri,
    hapusMateri,
    isUpdating,
  } = useMateriKelas(id_kelas);

  const [detail, setDetail] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ judul: "", deskripsi: "" });
  const [formError, setFormError] = useState("");

  const mulaiEdit = (item) => {
    setEditItem(item);
    setForm({
      judul: item.judul || "",
      deskripsi: item.deskripsi || "",
    });
    setFormError("");
  };

  const handleEdit = async (e) => {
    e.preventDefault();

    if (!form.judul.trim()) {
      setFormError("Judul materi wajib diisi.");
      return;
    }

    try {
      await editMateri({
        id_materi: editItem.id_materi,
        data: {
          judul: form.judul.trim(),
          deskripsi: form.deskripsi.trim(),
        },
      });
      setEditItem(null);
    } catch (err) {
      setFormError(
        err?.response?.data?.message || "Gagal memperbarui materi."
      );
    }
  };

  const handleHapus = async (id_materi) => {
    if (!window.confirm("Yakin ingin menghapus materi ini?")) return;

    try {
      await hapusMateri(id_materi);
    } catch (err) {
      window.alert(err?.response?.data?.message || "Gagal menghapus materi.");
    }
  };

  if (isLoading) return <LoadingData />;
  if (isError) return <ErrorData error={error} onRetry={refetch} />;

  const linkFileDetail =
    detail?.url_file ||
    (detail?.alamat_file?.startsWith("http") ? detail.alamat_file : "");

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Materi Pembelajaran</h2>
        <p className="mt-1 text-sm text-gray-500">
          Materi yang tersedia untuk kelas {kelas?.nama_kelas}.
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
              className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                    <FiBookOpen aria-hidden="true" className="h-6 w-6" />
                  </div>

                  {kelas?.nama_kelas && (
                    <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                      {kelas.nama_kelas}
                    </span>
                  )}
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

              <div className="mt-5 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                <button
                  onClick={() => setDetail(item)}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Detail
                </button>
                <button
                  onClick={() => mulaiEdit(item)}
                  className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleHapus(item.id_materi)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Hapus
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
                type="button"
                onClick={() => setDetail(null)}
                aria-label="Tutup modal"
                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {kelas?.nama_kelas && (
                <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                  {kelas.nama_kelas}
                </span>
              )}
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
              onClick={() => setDetail(null)}
              className="mt-6 w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* MODAL EDIT MATERI */}
      {editItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setEditItem(null)}
        >
          <form
            onSubmit={handleEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-4 rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-lg font-bold text-gray-900">Edit Materi</h3>
              <button
                type="button"
                onClick={() => setEditItem(null)}
                aria-label="Tutup modal"
                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {formError}
              </p>
            )}

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Judul
              </label>
              <input
                value={form.judul}
                onChange={(e) => setForm({ ...form, judul: e.target.value })}
                className="w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Deskripsi
              </label>
              <textarea
                rows="4"
                value={form.deskripsi}
                onChange={(e) =>
                  setForm({ ...form, deskripsi: e.target.value })
                }
                className="w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditItem(null)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              >
                Batal
              </button>
              <button
                disabled={isUpdating}
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {isUpdating ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};

export default MateriKelas;