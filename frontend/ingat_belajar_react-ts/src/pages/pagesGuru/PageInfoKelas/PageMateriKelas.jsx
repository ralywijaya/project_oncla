import { useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import useMateriKelas from "../../../costomHook/MaterKelasGuru";

import LoadingData from "../../../components/Loading";
import EmptyData from "../../../components/DataKosong";
import ErrorData from "../../../components/Error";
import { FiBookOpen, FiX } from "react-icons/fi";
import ResourceLink from "../../../components/ResourceLink";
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
      setFormError(err?.response?.data?.message || "Gagal memperbarui materi.");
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

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Materi Pembelajaran</h2>
        <p className="mt-1 text-sm text-gray-500">
          Materi yang tersedia untuk kelas {kelas.nama_kelas}.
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

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="flex justify-between">
              <h3 className="text-lg font-bold text-gray-900">Detail Materi</h3>
              <button onClick={() => setDetail(null)} className="text-gray-500">
                X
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
              className="mt-6 w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {editItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleEdit}
            className="w-full max-w-lg space-y-4 rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="flex justify-between">
              <h3 className="text-lg font-bold text-gray-900">Edit Materi</h3>
              <button
                type="button"
                onClick={() => setEditItem(null)}
                className="text-gray-500"
              >
                âœ•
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
import ResourceLink from "../../../components/ResourceLink";
