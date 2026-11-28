import { useRef, useState } from "react";
import { useParams } from "react-router-dom";

import {
  useAmbilMateri,
  useBuatMateri,
  useEditMateri,
  useHapusMateri,
} from "../../costomHook/MaterKelasGuru";

import { uploadFileCloudinary } from "../../config/Cloudinary.Config";

// ==========================================
// KONFIGURASI
// ==========================================

const FORMAT_DIIZINKAN = [
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "doc",
  "docx",
  "ppt",
  "pptx",
  "xls",
  "xlsx",
];

const MAKSIMAL_UKURAN = 10 * 1024 * 1024; // 10 MB

const formAwal = {
  judul: "",
  deskripsi: "",
  file: null,
  fileLamaUrl: "",
  fileLamaJenis: "",
  hapusFileLama: false,
};

// ==========================================
// HELPER
// ==========================================

const formatTanggal = (tanggal) => {
  if (!tanggal) return "-";

  return new Date(tanggal).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Terjadi kesalahan. Silakan coba kembali."
  );
};

// ==========================================
// KOMPONEN UTAMA
// ==========================================

function MateriGuru() {
  // ----------------------------------------
  // PARAMS KELAS
  // ----------------------------------------

  const { id_kelas } = useParams();

  // ----------------------------------------
  // STATE
  // ----------------------------------------

  const [form, setForm] = useState(formAwal);
  const [error, setError] = useState({});
  const [pesanError, setPesanError] = useState("");
  const [uploadingFile, setUploadingFile] = useState(false);

  const [formTerbuka, setFormTerbuka] = useState(false);
  const [modeEdit, setModeEdit] = useState(false);
  const [idEdit, setIdEdit] = useState(null);

  const [materiDetail, setMateriDetail] = useState(null);
  const [materiHapus, setMateriHapus] = useState(null);
  const [errorHapus, setErrorHapus] = useState("");

  const fileRef = useRef(null);

  // ----------------------------------------
  // REACT QUERY
  // ----------------------------------------

  const {
    data: responseMateri,
    isLoading: loadingMateri,
    isError: errorMateri,
    error: kesalahanMateri,
    refetch: refetchMateri,
  } = useAmbilMateri(id_kelas);

  const buatMutation = useBuatMateri(id_kelas);
  const editMutation = useEditMateri(id_kelas);
  const hapusMutation = useHapusMateri(id_kelas);

  const daftarMateri = responseMateri?.data || [];
  const infoKelas = responseMateri?.kelas || null;

  const loading =
    uploadingFile ||
    buatMutation.isPending ||
    editMutation.isPending;

  // ----------------------------------------
  // HANDLER INPUT
  // ----------------------------------------

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError((prev) => ({
      ...prev,
      [name]: "",
    }));

    setPesanError("");
  };

  // Validasi dan pilih file baru
  const handleFile = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const format = file.name.split(".").pop()?.toLowerCase();

    if (!FORMAT_DIIZINKAN.includes(format)) {
      setError((prev) => ({
        ...prev,
        file: `Format .${format} tidak diizinkan. Gunakan PDF, Word, PPT, Excel, atau gambar.`,
      }));
      e.target.value = "";
      return;
    }

    if (file.size > MAKSIMAL_UKURAN) {
      setError((prev) => ({
        ...prev,
        file: "Ukuran file maksimal 10 MB.",
      }));
      e.target.value = "";
      return;
    }

    setForm((prev) => ({
      ...prev,
      file,
      hapusFileLama: false,
    }));

    setError((prev) => ({
      ...prev,
      file: "",
    }));
    setPesanError("");
  };

  const hapusFileBaru = () => {
    setForm((prev) => ({
      ...prev,
      file: null,
    }));

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  const tandaiHapusFileLama = () => {
    setForm((prev) => ({
      ...prev,
      fileLamaUrl: "",
      fileLamaJenis: "",
      hapusFileLama: true,
    }));
  };

  // ----------------------------------------
  // VALIDASI FORM
  // ----------------------------------------

  const validasiForm = () => {
    const errorBaru = {};

    if (!form.judul.trim()) {
      errorBaru.judul = "Judul materi wajib diisi.";
    } else if (form.judul.trim().length > 150) {
      errorBaru.judul = "Judul materi maksimal 150 karakter.";
    }

    if (!form.deskripsi.trim()) {
      errorBaru.deskripsi = "Deskripsi materi wajib diisi.";
    }

    setError(errorBaru);

    return Object.keys(errorBaru).length === 0;
  };

  // ----------------------------------------
  // RESET & BUKA FORM
  // ----------------------------------------

  const resetForm = () => {
    setForm(formAwal);
    setError({});
    setPesanError("");
    setFormTerbuka(false);
    setModeEdit(false);
    setIdEdit(null);

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  const bukaForm = () => {
    resetForm();
    setFormTerbuka(true);
  };

  const handleEdit = (materi) => {
    setForm({
      judul: materi.judul || "",
      deskripsi: materi.deskripsi || "",
      file: null,
      fileLamaUrl: materi.alamat_file || "",
      fileLamaJenis: materi.jenis_file || "",
      hapusFileLama: false,
    });

    setModeEdit(true);
    setIdEdit(materi.id_materi);
    setFormTerbuka(true);
    setMateriDetail(null);
    setError({});
    setPesanError("");

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  // ----------------------------------------
  // UPLOAD CLOUDINARY & SUBMIT FORM
  // ----------------------------------------

  const uploadLampiranCloudinary = async () => {
    if (!form.file) return null;

    setUploadingFile(true);

    try {
      const hasil = await uploadFileCloudinary(form.file);
      const metadata = hasil?.data || hasil;

      if (!metadata?.public_id) {
        throw new Error(
          `Upload ${form.file.name} gagal: public_id tidak ditemukan.`
        );
      }

      return {
        public_id: metadata.public_id,
        resource_type:
          metadata.resource_type ||
          (form.file.type.startsWith("image/") ? "image" : "raw"),
        nama_file: form.file.name,
      };
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (!id_kelas) {
      setPesanError("ID kelas tidak ditemukan pada URL.");
      return;
    }

    if (!validasiForm()) return;

    setPesanError("");

    try {
      const file_materi = await uploadLampiranCloudinary();

      if (modeEdit) {
        await editMutation.mutateAsync({
          id_materi: idEdit,
          data: {
            judul: form.judul.trim(),
            deskripsi: form.deskripsi.trim(),
            ...(file_materi && { file_materi }),
            ...(form.hapusFileLama && !file_materi && { hapus_file: true }),
          },
        });
      } else {
        await buatMutation.mutateAsync({
          judul: form.judul.trim(),
          deskripsi: form.deskripsi.trim(),
          ...(file_materi && { file_materi }),
        });
      }

      resetForm();
    } catch (err) {
      setPesanError(getErrorMessage(err));
    }
  };

  // ----------------------------------------
  // HAPUS MATERI
  // ----------------------------------------

  const bukaKonfirmasiHapus = (materi) => {
    setMateriHapus(materi);
    setErrorHapus("");
  };

  const handleHapus = async () => {
    if (!materiHapus || hapusMutation.isPending) return;

    setErrorHapus("");

    try {
      await hapusMutation.mutateAsync(materiHapus.id_materi);

      if (materiDetail?.id_materi === materiHapus.id_materi) {
        setMateriDetail(null);
      }

      setMateriHapus(null);
    } catch (err) {
      setErrorHapus(getErrorMessage(err));
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* VALIDASI PARAMS */}
        {!id_kelas && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Parameter ID kelas tidak ditemukan. Pastikan halaman dibuka melalui rute kelas yang valid.
          </div>
        )}

        {/* HEADER */}
        <div className="mb-6 flex flex-col justify-between gap-4 rounded-xl border border-blue-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900">
                Materi Pembelajaran
              </h1>
              {infoKelas?.nama_kelas && (
                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
                  {infoKelas.nama_kelas}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-gray-500">
              Kelola dan bagikan bahan ajar untuk kelas ini.
            </p>
          </div>

          <button
            type="button"
            onClick={bukaForm}
            disabled={!id_kelas}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4v16m8-8H4"
              />
            </svg>
            Buat Materi
          </button>
        </div>

        {/* ================================= */}
        {/* FORM BUAT DAN EDIT MATERI */}
        {/* ================================= */}
        {formTerbuka && (
          <div className="mb-8 rounded-xl border border-blue-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex items-center justify-between border-b border-blue-100 pb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {modeEdit ? "Edit Materi" : "Buat Materi Baru"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Lengkapi judul, deskripsi, dan lampiran materi untuk kelas ini.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                disabled={loading}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-blue-50 hover:text-blue-700"
                aria-label="Tutup form"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {pesanError && (
              <div className="mb-5 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
                <span>{pesanError}</span>
                <button
                  type="button"
                  onClick={() => setPesanError("")}
                  className="ml-3 font-semibold text-red-800 hover:underline"
                >
                  Tutup
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* JUDUL */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Judul Materi <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="judul"
                  maxLength={150}
                  value={form.judul}
                  onChange={handleChange}
                  disabled={loading}
                  placeholder="Masukkan judul materi"
                  className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 ${
                    error.judul
                      ? "border-red-500 focus:ring-red-100"
                      : "border-gray-300 focus:border-blue-600 focus:ring-blue-100"
                  }`}
                />

                {error.judul && (
                  <p className="mt-1.5 text-xs text-red-600">{error.judul}</p>
                )}
              </div>

              {/* DESKRIPSI */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Deskripsi Materi <span className="text-red-500">*</span>
                </label>

                <textarea
                  name="deskripsi"
                  rows="4"
                  value={form.deskripsi}
                  onChange={handleChange}
                  disabled={loading}
                  placeholder="Tuliskan penjelasan materi pembelajaran..."
                  className={`w-full resize-y rounded-lg border px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 ${
                    error.deskripsi
                      ? "border-red-500 focus:ring-red-100"
                      : "border-gray-300 focus:border-blue-600 focus:ring-blue-100"
                  }`}
                />

                {error.deskripsi && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {error.deskripsi}
                  </p>
                )}
              </div>

              {/* FILE LAMA SAAT MODE EDIT */}
              {modeEdit && form.fileLamaUrl && !form.file && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Lampiran Saat Ini
                  </label>

                  <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50/60 px-3.5 py-2.5 text-sm">
                    <a
                      href={form.fileLamaUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-blue-700 hover:underline"
                    >
                      Lihat Berkas ({form.fileLamaJenis?.toUpperCase() || "FILE"})
                    </a>

                    <button
                      type="button"
                      onClick={tandaiHapusFileLama}
                      disabled={loading}
                      className="text-xs font-medium text-red-600 hover:underline"
                    >
                      Hapus Lampiran
                    </button>
                  </div>
                </div>
              )}

              {/* FILE LAMPIRAN BARU */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  {modeEdit ? "Ganti / Upload File Lampiran" : "File Lampiran"}
                </label>

                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
                  onChange={handleFile}
                  disabled={loading}
                  className="block w-full cursor-pointer rounded-lg border border-gray-300 bg-gray-50 text-sm text-gray-600 file:mr-4 file:border-0 file:bg-blue-50 file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-blue-700 hover:file:bg-blue-100"
                />

                {error.file && (
                  <p className="mt-1.5 text-xs text-red-600">{error.file}</p>
                )}

                {form.file && (
                  <div className="mt-2.5 flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50/50 px-3 py-2 text-sm text-gray-700">
                    <div className="flex min-w-0 items-center gap-2">
                      <svg
                        className="h-4 w-4 shrink-0 text-blue-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l7.071-7.071a4 4 0 00-5.657-5.657l-7.07 7.071a6 6 0 108.485 8.485L20.5 11"
                        />
                      </svg>
                      <span className="truncate">{form.file.name}</span>
                      <span className="shrink-0 text-xs text-gray-400">
                        ({(form.file.size / 1024 / 1024).toFixed(2)} MB)
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={hapusFileBaru}
                      disabled={loading}
                      className="ml-3 text-xs font-medium text-red-600 hover:underline"
                    >
                      Batal File
                    </button>
                  </div>
                )}

                <p className="mt-1.5 text-xs text-gray-400">
                  Opsional. Maksimal 10 MB (PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, JPG, PNG).
                </p>
              </div>

              {/* BUTTON */}
              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={loading}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading && (
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      />
                    </svg>
                  )}

                  {uploadingFile
                    ? "Mengunggah File..."
                    : loading
                    ? "Menyimpan..."
                    : modeEdit
                    ? "Simpan Perubahan"
                    : "Buat Materi"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ================================= */}
        {/* TABLE CARD DAFTAR MATERI */}
        {/* ================================= */}
        <div className="overflow-hidden rounded-xl border border-blue-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-blue-100 bg-white px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                Daftar Materi Kelas
              </h2>
              <p className="mt-0.5 text-sm text-gray-500">
                Total {daftarMateri.length} materi tersedia pada kelas ini.
              </p>
            </div>

            <button
              type="button"
              onClick={() => refetchMateri()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/60 px-3.5 py-2 text-xs font-medium text-blue-700 transition hover:bg-blue-100"
            >
              Muat Ulang
            </button>
          </div>

          {loadingMateri ? (
            <div className="py-16 text-center text-sm text-gray-500">
              Memuat daftar materi...
            </div>
          ) : errorMateri ? (
            <div className="px-5 py-14 text-center">
              <p className="text-sm font-medium text-red-600">
                {getErrorMessage(kesalahanMateri)}
              </p>
              <button
                type="button"
                onClick={() => refetchMateri()}
                className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
              >
                Coba Lagi
              </button>
            </div>
          ) : daftarMateri.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                <svg
                  className="h-7 w-7 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5s3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18s-3.332.477-4.5 1.253"
                  />
                </svg>
              </div>

              <h3 className="text-base font-semibold text-gray-800">
                Belum Ada Materi
              </h3>

              <p className="mt-1 max-w-sm text-sm text-gray-500">
                Materi pembelajaran yang kamu buat untuk kelas ini akan ditampilkan dalam tabel di sini.
              </p>

              <button
                type="button"
                onClick={bukaForm}
                className="mt-5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-800"
              >
                Buat Materi Pertama
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600">
                <thead className="border-b border-blue-100 bg-blue-50/80 text-xs uppercase tracking-wider text-blue-900">
                  <tr>
                    <th scope="col" className="w-12 px-5 py-3.5 font-semibold">
                      No
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Judul Materi
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Deskripsi
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Lampiran
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Tanggal Dibuat
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3.5 text-right font-semibold"
                    >
                      Aksi
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 bg-white">
                  {daftarMateri.map((materi, index) => (
                    <tr
                      key={materi.id_materi}
                      className="transition hover:bg-blue-50/30"
                    >
                      {/* NO */}
                      <td className="px-5 py-4 font-medium text-gray-500">
                        {index + 1}
                      </td>

                      {/* JUDUL MATERI */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                            <svg
                              className="h-5 w-5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth="1.7"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5s3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18s-3.332.477-4.5 1.253"
                              />
                            </svg>
                          </div>
                          <span className="font-semibold text-gray-900">
                            {materi.judul}
                          </span>
                        </div>
                      </td>

                      {/* DESKRIPSI */}
                      <td className="max-w-xs px-5 py-4">
                        <p className="line-clamp-2 text-sm text-gray-500">
                          {materi.deskripsi || "-"}
                        </p>
                      </td>

                      {/* FILE LAMPIRAN */}
                      <td className="px-5 py-4">
                        {materi.alamat_file ? (
                          <a
                            href={materi.alamat_file}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100"
                          >
                            <span>
                              {materi.jenis_file?.toUpperCase() || "BERKAS"}
                            </span>
                          </a>
                        ) : (
                          <span className="text-xs text-gray-400">
                            Tidak ada file
                          </span>
                        )}
                      </td>

                      {/* TANGGAL DIBUAT */}
                      <td className="whitespace-nowrap px-5 py-4 text-xs text-gray-500">
                        {formatTanggal(materi.dibuat_pada)}
                      </td>

                      {/* IKON AKSI: DETAIL, EDIT, HAPUS */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {/* IKON DETAIL */}
                          <button
                            type="button"
                            onClick={() => setMateriDetail(materi)}
                            title="Lihat Detail Materi"
                            aria-label="Lihat Detail Materi"
                            className="rounded-lg border border-blue-200 bg-white p-2 text-blue-700 transition hover:bg-blue-50"
                          >
                            <svg
                              className="h-4 w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M2.25 12s3.75-7.5 9.75-7.5 9.75 7.5 9.75 7.5-3.75 7.5-9.75 7.5S2.25 12 2.25 12z"
                              />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </button>

                          {/* IKON EDIT */}
                          <button
                            type="button"
                            onClick={() => handleEdit(materi)}
                            title="Edit Materi"
                            aria-label="Edit Materi"
                            className="rounded-lg border border-gray-200 bg-white p-2 text-amber-600 transition hover:bg-amber-50"
                          >
                            <svg
                              className="h-4 w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z"
                              />
                            </svg>
                          </button>

                          {/* IKON HAPUS */}
                          <button
                            type="button"
                            onClick={() => bukaKonfirmasiHapus(materi)}
                            title="Hapus Materi"
                            aria-label="Hapus Materi"
                            className="rounded-lg border border-gray-200 bg-white p-2 text-red-600 transition hover:bg-red-50"
                          >
                            <svg
                              className="h-4 w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                              />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ================================= */}
      {/* MODAL DETAIL MATERI */}
      {/* ================================= */}
      {materiDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/50 p-4"
          onClick={() => setMateriDetail(null)}
        >
          <div
            className="my-auto w-full max-w-xl rounded-xl border border-blue-100 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-blue-100 bg-blue-50/60 px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Detail Materi
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  Informasi lengkap materi pembelajaran.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setMateriDetail(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-white hover:text-gray-700"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
              {/* NAMA / JUDUL MATERI */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Nama / Judul Materi
                </p>
                <p className="mt-1 text-base font-semibold text-gray-900">
                  {materiDetail.judul || "-"}
                </p>
              </div>

              {/* DESKRIPSI */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Deskripsi
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                  {materiDetail.deskripsi || "-"}
                </p>
              </div>

              {/* TANGGAL DIBUAT */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Tanggal Dibuat
                </p>
                <p className="mt-1 text-sm text-gray-700">
                  {formatTanggal(materiDetail.dibuat_pada)}
                </p>
              </div>

              {/* FILE LAMPIRAN */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  File Lampiran
                </p>

                {materiDetail.alamat_file ? (
                  <div className="mt-2 flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50/50 p-3">
                    <span className="text-xs font-semibold uppercase text-blue-800">
                      Format: {materiDetail.jenis_file || "Berkas"}
                    </span>

                    <a
                      href={materiDetail.alamat_file}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                    >
                      Buka / Unduh File
                    </a>
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-gray-500">
                    Tidak ada file lampiran.
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-4">
              <button
                type="button"
                onClick={() => setMateriDetail(null)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Tutup
              </button>

              <button
                type="button"
                onClick={() => handleEdit(materiDetail)}
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
              >
                Edit Materi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================= */}
      {/* MODAL KONFIRMASI HAPUS */}
      {/* ================================= */}
      {materiHapus && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/50 p-4"
          onClick={() => !hapusMutation.isPending && setMateriHapus(null)}
        >
          <div
            className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <svg
                className="h-6 w-6 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v4m0 4h.01M10.29 3.86l-8.1 14.02A2 2 0 003.92 21h16.16a2 2 0 001.73-3.12l-8.1-14.02a2 2 0 00-3.46 0z"
                />
              </svg>
            </div>

            <h3 className="text-center text-lg font-semibold text-gray-900">
              Hapus Materi?
            </h3>

            <p className="mt-2 text-center text-sm leading-5 text-gray-500">
              Apakah kamu yakin ingin menghapus materi{" "}
              <span className="font-semibold text-gray-800">
                "{materiHapus.judul}"
              </span>
              ? Data yang dihapus tidak dapat dikembalikan.
            </p>

            {errorHapus && (
              <p className="mt-3 rounded-lg bg-red-50 p-2.5 text-center text-xs text-red-600">
                {errorHapus}
              </p>
            )}

            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setMateriHapus(null)}
                disabled={hapusMutation.isPending}
                className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              >
                Tidak
              </button>

              <button
                type="button"
                onClick={handleHapus}
                disabled={hapusMutation.isPending}
                className="rounded-lg bg-red-600 px-5 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
              >
                {hapusMutation.isPending ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MateriGuru;