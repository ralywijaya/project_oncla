import { useState } from "react";
import { useParams } from "react-router-dom";
import {
  FiX,
  FiTrash2,
  FiEdit2,
  FiEye,
  FiCheckSquare,
  FiMessageCircle,
} from "react-icons/fi";
import ResourceLink from "../../../components/ResourceLink";
import ModalPreviewPdf from "../../../components/ModalPriviewPdf";

import {
  useAmbilTugas,
  useBuatTugas,
  useEditTugas,
  useHapusTugas,
} from "../../../costomHook/TugasGuru";

import ModalPenilaianTugas from "./PagePenilaianTugas";
import ModalChatTugas from "./PageChatTugas";

// ==========================================
// KONFIGURASI
// ==========================================

const jenisTugas = ["Kuis", "Esai", "Jawaban Teks", "Berkas"];

const formKosong = {
  judul: "",
  deskripsi: "",
  jenis_tugas: "",
  link_kuis: "",
  tenggat_waktu: "",
  lampiran: [],
  fileLama: [],
  hapus_file: [],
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

const formatTanggalInput = (tanggal) => {
  if (!tanggal) return "";

  const date = new Date(tanggal);
  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

const isFilePdf = (namaFile = "") => {
  return namaFile.toLowerCase().endsWith(".pdf");
};

const getLinkFile = (file) => {
  if (!file) return "";
  return (
    file.url_file ||
    (file.alamat_file?.startsWith("http") ? file.alamat_file : "")
  );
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

function TugasGuru() {
  // ----------------------------------------
  // PARAMS KELAS
  // ----------------------------------------

  const { id_kelas } = useParams();

  // ----------------------------------------
  // STATE
  // ----------------------------------------

  const [form, setForm] = useState(formKosong);
  const [error, setError] = useState({});
  const [pesanError, setPesanError] = useState("");

  const [formTerbuka, setFormTerbuka] = useState(false);
  const [tugasDetail, setTugasDetail] = useState(null);
  const [tugasEdit, setTugasEdit] = useState(null);
  const [tugasPenilaian, setTugasPenilaian] = useState(null);
  const [tugasChat, setTugasChat] = useState(null);
  const [pdfPreview, setPdfPreview] = useState(null);

  // ----------------------------------------
  // REACT QUERY
  // ----------------------------------------

  const {
    data: responseTugas,
    isLoading: loadingTugas,
    isError: errorTugas,
    error: kesalahanTugas,
    refetch: refetchTugas,
  } = useAmbilTugas(id_kelas);

  const buatMutation = useBuatTugas(id_kelas);
  const editMutation = useEditTugas(id_kelas);
  const hapusMutation = useHapusTugas(id_kelas);

  const loading = buatMutation.isPending || editMutation.isPending;

  // ----------------------------------------
  // DATA
  // ----------------------------------------

  const daftarTugas = responseTugas?.data || [];

  // ----------------------------------------
  // HELPER FORM
  // ----------------------------------------

  const ubahForm = (name, value) => {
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

  // ----------------------------------------
  // PILIH FILE BARU (DISIMPAN SEBAGAI FILE ASLI)
  // ----------------------------------------

  const handleLampiran = (e) => {
    const files = Array.from(e.target.files || []);
    const jumlahSekarang = form.fileLama.length + form.lampiran.length;

    if (jumlahSekarang + files.length > 5) {
      setPesanError("Maksimal 5 file lampiran.");
      e.target.value = "";
      return;
    }

    const formatDiizinkan = [
      "pdf",
      "jpg",
      "jpeg",
      "png",
      "webp",
      "doc",
      "docx",
      "xls",
      "xlsx",
      "ppt",
      "pptx",
    ];

    const fileValid = [];

    for (const file of files) {
      const format = file.name.split(".").pop().toLowerCase();

      if (!formatDiizinkan.includes(format)) {
        setPesanError(`${file.name}: format file tidak diizinkan.`);
        e.target.value = "";
        return;
      }

      if (file.size > 15 * 1024 * 1024) {
        setPesanError(`${file.name}: ukuran file maksimal 15 MB.`);
        e.target.value = "";
        return;
      }

      fileValid.push(file);
    }

    setForm((prev) => ({
      ...prev,
      lampiran: [...prev.lampiran, ...fileValid],
    }));

    setPesanError("");
    e.target.value = "";
  };

  // ----------------------------------------
  // HAPUS FILE BARU & LAMA
  // ----------------------------------------

  const hapusLampiranBaru = (index) => {
    setForm((prev) => ({
      ...prev,
      lampiran: prev.lampiran.filter((_, i) => i !== index),
    }));
  };

  const hapusLampiranLama = (id_file) => {
    setForm((prev) => ({
      ...prev,
      fileLama: prev.fileLama.filter((file) => file.id_file !== id_file),
      hapus_file: [...prev.hapus_file, id_file],
    }));
  };

  // ----------------------------------------
  // VALIDASI FORM
  // ----------------------------------------

  const validasiForm = () => {
    const errorBaru = {};

    if (!form.judul.trim()) {
      errorBaru.judul = "Judul tugas wajib diisi.";
    } else if (form.judul.trim().length > 150) {
      errorBaru.judul = "Judul maksimal 150 karakter.";
    }

    if (!form.deskripsi.trim()) {
      errorBaru.deskripsi = "Deskripsi wajib diisi.";
    }

    if (!jenisTugas.includes(form.jenis_tugas)) {
      errorBaru.jenis_tugas = "Pilih jenis tugas.";
    }

    if (form.jenis_tugas === "Esai" && !form.link_kuis.trim()) {
      errorBaru.link_kuis = "Link wajib diisi untuk Esai.";
    }

    if (form.link_kuis.trim()) {
      try {
        const url = new URL(form.link_kuis.trim());

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error();
        }
      } catch {
        errorBaru.link_kuis = "Format link tidak valid.";
      }
    }

    const jumlahFile = form.fileLama.length + form.lampiran.length;

    if (jumlahFile > 5) {
      errorBaru.lampiran = "Maksimal 5 file.";
    }

    if (form.tenggat_waktu && !tugasEdit) {
      const tanggal = new Date(form.tenggat_waktu);

      if (Number.isNaN(tanggal.getTime()) || tanggal <= new Date()) {
        errorBaru.tenggat_waktu = "Tenggat harus berada di masa depan.";
      }
    }

    setError(errorBaru);

    return Object.keys(errorBaru).length === 0;
  };

  // ----------------------------------------
  // RESET & BUKA FORM
  // ----------------------------------------

  const resetForm = () => {
    setForm(formKosong);
    setError({});
    setPesanError("");
    setFormTerbuka(false);
    setTugasEdit(null);
  };

  const bukaForm = () => {
    setForm(formKosong);
    setError({});
    setPesanError("");
    setTugasEdit(null);
    setFormTerbuka(true);
  };

  const bukaEdit = (tugas) => {
    const sudahDigunakan =
      (tugas._count?.pengumpulan_tugas || 0) > 0 ||
      (tugas._count?.percobaan_kuis || 0) > 0;

    setTugasEdit(tugas);

    setForm({
      judul: tugas.judul || "",
      deskripsi: tugas.deskripsi || "",
      jenis_tugas: tugas.jenis_tugas || "",
      link_kuis: tugas.link_kuis?.url_kuis || "",
      tenggat_waktu: formatTanggalInput(tugas.tenggat_waktu),
      lampiran: [],
      fileLama: sudahDigunakan ? [] : [...(tugas.file_tugas || [])],
      hapus_file: [],
    });

    setError({});
    setPesanError("");
    setFormTerbuka(true);
  };

  // ----------------------------------------
  // SUBMIT FORM (BUAT & EDIT KE SUPABASE VIA BACKEND)
  // ----------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;
    if (!validasiForm()) return;

    setPesanError("");

    try {
      const dataTugas = {
        judul: form.judul.trim(),
        deskripsi: form.deskripsi.trim(),
        jenis_tugas: form.jenis_tugas,
        link_kuis: form.link_kuis.trim(),
        tenggat_waktu: form.tenggat_waktu
          ? new Date(form.tenggat_waktu).toISOString()
          : "",
        file_tugas: form.lampiran, // Array objek File asli untuk FormData Multer
      };

      if (tugasEdit) {
        await editMutation.mutateAsync({
          id_tugas: tugasEdit.id_tugas,
          data: {
            ...dataTugas,
            hapus_file: form.hapus_file,
          },
        });
      } else {
        await buatMutation.mutateAsync({
          ...dataTugas,
          penerima: [id_kelas],
        });
      }

      resetForm();
      setTugasDetail(null);
    } catch (err) {
      setPesanError(getErrorMessage(err));
    }
  };

  // ----------------------------------------
  // HAPUS TUGAS SESUAI KELAS
  // ----------------------------------------

  const handleHapus = async (tugas) => {
    const konfirmasi = window.confirm(
      `Hapus tugas "${tugas.judul}" dari kelas ini?`
    );

    if (!konfirmasi) return;

    try {
      await hapusMutation.mutateAsync(tugas.id_tugas);

      if (tugasDetail?.id_tugas === tugas.id_tugas) {
        setTugasDetail(null);
      }
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  // ----------------------------------------
  // NAMA KELAS & DETAIL
  // ----------------------------------------

  const getNamaKelas = (tugas) => {
    return (tugas.sasaran_tugas || [])
      .map((item) => item.kelas?.nama_kelas)
      .filter(Boolean);
  };

  const handleDetail = (tugas) => {
    setTugasDetail(tugas);
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tugas</h1>
            <p className="mt-1 text-sm text-gray-500">
              Kelola dan buat tugas untuk kelas ini.
            </p>
          </div>

          <button
            type="button"
            onClick={bukaForm}
            className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
          >
            + Buat Tugas
          </button>
        </div>

        {/* ================================= */}
        {/* FORM BUAT / EDIT */}
        {/* ================================= */}

        {formTerbuka && (
          <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex items-center justify-between border-b pb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {tugasEdit ? "Edit Tugas" : "Buat Tugas Baru"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Lengkapi informasi tugas untuk kelas ini.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                disabled={loading}
                aria-label="Tutup form"
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* JUDUL */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Judul Tugas *
                </label>

                <input
                  type="text"
                  maxLength={150}
                  value={form.judul}
                  onChange={(e) => ubahForm("judul", e.target.value)}
                  disabled={loading}
                  placeholder="Masukkan judul tugas"
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none ${
                    error.judul
                      ? "border-red-500"
                      : "border-gray-300 focus:border-blue-500"
                  }`}
                />

                {error.judul && (
                  <p className="mt-1 text-xs text-red-600">{error.judul}</p>
                )}
              </div>

              {/* DESKRIPSI */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Deskripsi *
                </label>

                <textarea
                  rows={4}
                  value={form.deskripsi}
                  onChange={(e) => ubahForm("deskripsi", e.target.value)}
                  disabled={loading}
                  placeholder="Tuliskan deskripsi tugas"
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none ${
                    error.deskripsi ? "border-red-500" : "border-gray-300"
                  }`}
                />

                {error.deskripsi && (
                  <p className="mt-1 text-xs text-red-600">{error.deskripsi}</p>
                )}
              </div>

              {/* JENIS TUGAS */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Jenis Tugas *
                </label>

                <select
                  value={form.jenis_tugas}
                  onChange={(e) => ubahForm("jenis_tugas", e.target.value)}
                  disabled={
                    loading ||
                    Boolean(
                      tugasEdit &&
                        ((tugasEdit._count?.pengumpulan_tugas || 0) > 0 ||
                          (tugasEdit._count?.percobaan_kuis || 0) > 0)
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
                >
                  <option value="">Pilih jenis tugas</option>

                  {jenisTugas.map((jenis) => (
                    <option key={jenis} value={jenis}>
                      {jenis}
                    </option>
                  ))}
                </select>

                {error.jenis_tugas && (
                  <p className="mt-1 text-xs text-red-600">
                    {error.jenis_tugas}
                  </p>
                )}
              </div>

              {/* LINK */}
              {form.jenis_tugas && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Link Tugas{" "}
                    {form.jenis_tugas === "Esai" ? "*" : "(Opsional)"}
                  </label>

                  <input
                    type="url"
                    value={form.link_kuis}
                    onChange={(e) => ubahForm("link_kuis", e.target.value)}
                    disabled={
                      loading ||
                      Boolean(
                        tugasEdit &&
                          ((tugasEdit._count?.pengumpulan_tugas || 0) > 0 ||
                            (tugasEdit._count?.percobaan_kuis || 0) > 0)
                      )
                    }
                    placeholder="https://contoh.com"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
                  />

                  {error.link_kuis && (
                    <p className="mt-1 text-xs text-red-600">
                      {error.link_kuis}
                    </p>
                  )}
                </div>
              )}

              {/* TENGGAT */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Batas Waktu
                </label>

                <input
                  type="datetime-local"
                  value={form.tenggat_waktu}
                  onChange={(e) => ubahForm("tenggat_waktu", e.target.value)}
                  disabled={loading}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
                />

                {error.tenggat_waktu && (
                  <p className="mt-1 text-xs text-red-600">
                    {error.tenggat_waktu}
                  </p>
                )}
              </div>

              {/* FILE LAMA */}
              {form.fileLama.length > 0 && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Lampiran Saat Ini
                  </label>

                  <div className="space-y-2">
                    {form.fileLama.map((file) => {
                      const linkAkses = getLinkFile(file);

                      return (
                        <div
                          key={file.id_file}
                          className="flex items-center justify-between rounded-lg border border-gray-200 p-3"
                        >
                          {linkAkses ? (
                            <a
                              href={linkAkses}
                              target="_blank"
                              rel="noreferrer"
                              className="min-w-0 truncate text-sm text-blue-600 hover:underline"
                            >
                              {file.nama_file}
                            </a>
                          ) : (
                            <span className="min-w-0 truncate text-sm text-gray-700">
                              {file.nama_file}
                            </span>
                          )}

                          <div className="ml-3 flex shrink-0 items-center gap-3">
                            {isFilePdf(file.nama_file) && linkAkses && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPdfPreview({
                                    nama_file: file.nama_file,
                                    sumber: linkAkses,
                                  })
                                }
                                className="text-sm font-medium text-blue-600 hover:underline"
                              >
                                Preview
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => hapusLampiranLama(file.id_file)}
                              disabled={loading}
                              className="text-sm text-red-600"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* FILE BARU */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Tambah Lampiran
                </label>

                <input
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                  onChange={handleLampiran}
                  disabled={loading}
                  className="block w-full cursor-pointer rounded-lg border border-gray-300 bg-gray-50 text-sm file:mr-4 file:border-0 file:bg-blue-50 file:px-4 file:py-2.5 file:font-medium file:text-blue-700"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Maksimal 5 file keseluruhan, masing-masing 15 MB.
                </p>

                {form.lampiran.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {form.lampiran.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="flex items-center justify-between rounded-lg border border-gray-200 p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-gray-700">
                            {file.name}
                          </p>
                          <p className="text-xs text-gray-400">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>

                        <div className="ml-3 flex shrink-0 items-center gap-3">
                          {isFilePdf(file.name) && (
                            <button
                              type="button"
                              onClick={() =>
                                setPdfPreview({
                                  nama_file: file.name,
                                  sumber: file,
                                })
                              }
                              className="text-sm font-medium text-blue-600 hover:underline"
                            >
                              Preview
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => hapusLampiranBaru(index)}
                            disabled={loading}
                            className="text-sm text-red-600"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ERROR */}
              {pesanError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {pesanError}
                </div>
              )}

              {/* BUTTON */}
              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={loading}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading
                    ? "Menyimpan..."
                    : tugasEdit
                    ? "Simpan Perubahan"
                    : "Buat Tugas"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ================================= */}
        {/* DAFTAR TUGAS */}
        {/* ================================= */}

        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-gray-900">Daftar Tugas</h2>
              <p className="mt-1 text-sm text-gray-500">
                Tugas yang diberikan pada kelas ini.
              </p>
            </div>

            <button
              type="button"
              onClick={() => refetchTugas()}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
            >
              Muat Ulang
            </button>
          </div>

          {loadingTugas ? (
            <div className="py-14 text-center text-sm text-gray-500">
              Memuat daftar tugas...
            </div>
          ) : errorTugas ? (
            <div className="px-5 py-14 text-center">
              <p className="text-sm text-red-600">
                {getErrorMessage(kesalahanTugas)}
              </p>

              <button
                onClick={() => refetchTugas()}
                className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm text-white"
              >
                Coba Lagi
              </button>
            </div>
          ) : daftarTugas.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
              <h3 className="font-semibold text-gray-800">Belum Ada Tugas</h3>
              <p className="mt-1 text-sm text-gray-500">
                Tugas yang kamu buat di kelas ini akan ditampilkan di sini.
              </p>

              <button
                type="button"
                onClick={bukaForm}
                className="mt-5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white"
              >
                Buat Tugas Pertama
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {daftarTugas.map((tugas) => (
                <div key={tugas.id_tugas} className="px-5 py-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    {/* INFORMASI CARD */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-gray-900">
                          {tugas.judul}
                        </h3>

                        <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs text-blue-700">
                          {tugas.jenis_tugas}
                        </span>

                        <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
                          {tugas.status || "DRAF"}
                        </span>

                        {getNamaKelas(tugas).map((namaKelas, idx) => (
                          <span
                            key={idx}
                            className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700"
                          >
                            {namaKelas}
                          </span>
                        ))}
                      </div>

                      <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                        {tugas.deskripsi}
                      </p>

                      {/* DETAIL SINGKAT */}
                      <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-gray-500 sm:grid-cols-2">
                        <p>
                          <span className="font-medium text-gray-700">
                            Dibuat:
                          </span>{" "}
                          {formatTanggal(tugas.dibuat_pada)}
                        </p>

                        <p>
                          <span className="font-medium text-gray-700">
                            Tenggat:
                          </span>{" "}
                          {formatTanggal(tugas.tenggat_waktu)}
                        </p>

                        <p>
                          <span className="font-medium text-gray-700">
                            Lampiran:
                          </span>{" "}
                          {tugas.file_tugas?.length || 0} file
                        </p>

                        <p>
                          <span className="font-medium text-gray-700">
                            Dikumpulkan:
                          </span>{" "}
                          {tugas._count?.pengumpulan_tugas || 0} murid
                        </p>
                      </div>
                    </div>

                    {/* TOMBOL ICON AKSI */}
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDetail(tugas)}
                        title="Detail Tugas"
                        aria-label="Detail Tugas"
                        className="rounded-lg border border-gray-200 p-2 text-blue-700 hover:bg-blue-50"
                      >
                        <FiEye aria-hidden="true" className="h-5 w-5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setTugasPenilaian(tugas)}
                        title="Penilaian Tugas"
                        aria-label="Penilaian Tugas"
                        className="rounded-lg border border-gray-200 p-2 text-emerald-700 hover:bg-emerald-50"
                      >
                        <FiCheckSquare aria-hidden="true" className="h-5 w-5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setTugasChat(tugas)}
                        title="Chat Tugas"
                        aria-label="Chat Tugas"
                        className="rounded-lg border border-gray-200 p-2 text-indigo-700 hover:bg-indigo-50"
                      >
                        <FiMessageCircle
                          aria-hidden="true"
                          className="h-5 w-5"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => bukaEdit(tugas)}
                        title="Edit Tugas"
                        aria-label="Edit Tugas"
                        className="rounded-lg border border-gray-200 p-2 text-amber-600 hover:bg-amber-50"
                      >
                        <FiEdit2 aria-hidden="true" className="h-5 w-5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleHapus(tugas)}
                        disabled={hapusMutation.isPending}
                        title="Hapus Tugas"
                        aria-label="Hapus Tugas"
                        className="rounded-lg border border-gray-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <FiTrash2 aria-hidden="true" className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ================================= */}
      {/* MODAL DETAIL TUGAS */}
      {/* ================================= */}

      {tugasDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/50 p-4"
          onClick={() => setTugasDetail(null)}
        >
          <div
            className="my-auto w-full max-w-2xl rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Detail Tugas
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Informasi lengkap tugas.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setTugasDetail(null)}
                aria-label="Tutup modal"
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
              <div>
                <p className="text-xs font-medium text-gray-400">JUDUL TUGAS</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {tugasDetail.judul}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-400">DESKRIPSI</p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
                  {tugasDetail.deskripsi || "-"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-400">JENIS TUGAS</p>
                <p className="mt-1 text-sm text-gray-700">
                  {tugasDetail.jenis_tugas}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-400">STATUS</p>
                <p className="mt-1 text-sm text-gray-700">
                  {tugasDetail.status || "DRAF"}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-gray-400">
                    TANGGAL DIBUAT
                  </p>
                  <p className="mt-1 text-sm text-gray-700">
                    {formatTanggal(tugasDetail.dibuat_pada)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-400">
                    TENGGAT WAKTU
                  </p>
                  <p className="mt-1 text-sm text-gray-700">
                    {formatTanggal(tugasDetail.tenggat_waktu)}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-400">LINK TUGAS</p>
                {tugasDetail.link_kuis?.url_kuis ? (
                  <ResourceLink
                    href={tugasDetail.link_kuis.url_kuis}
                    label="Buka tautan tugas"
                    className="mt-2"
                  />
                ) : (
                  <p className="mt-1 text-sm text-gray-700">
                    Tidak ada link tugas.
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-gray-400">
                  PENERIMA / KELAS
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {getNamaKelas(tugasDetail).length > 0 ? (
                    getNamaKelas(tugasDetail).map((nama, index) => (
                      <span
                        key={index}
                        className="rounded-md bg-blue-50 px-2.5 py-1 text-xs text-blue-700"
                      >
                        {nama}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">Tidak ada penerima.</p>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-400">LAMPIRAN</p>
                {tugasDetail.file_tugas?.length > 0 ? (
                  <div className="mt-2 space-y-2">
                    {tugasDetail.file_tugas.map((file) => {
                      const linkAkses = getLinkFile(file);

                      return (
                        <div
                          key={file.id_file}
                          className="flex items-center gap-2"
                        >
                          <div className="min-w-0 flex-1">
                            {linkAkses ? (
                              <ResourceLink
                                href={linkAkses}
                                name={`${file.nama_file}${
                                  file.ukuran_file
                                    ? ` (${(
                                        file.ukuran_file /
                                        1024 /
                                        1024
                                      ).toFixed(2)} MB)`
                                    : ""
                                }`}
                                className="w-full justify-between"
                              />
                            ) : (
                              <p className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-500">
                                {file.nama_file} (Tautan file belum tersedia)
                              </p>
                            )}
                          </div>

                          {isFilePdf(file.nama_file) && linkAkses && (
                            <button
                              type="button"
                              onClick={() =>
                                setPdfPreview({
                                  nama_file: file.nama_file,
                                  sumber: linkAkses,
                                })
                              }
                              title="Preview PDF"
                              className="flex shrink-0 items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100"
                            >
                              <FiEye className="h-4 w-4" />
                              <span>Preview</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-gray-700">
                    Tidak ada lampiran.
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-between border-t border-gray-100 px-5 py-4">
              <button
                type="button"
                onClick={() => {
                  setTugasDetail(null);
                  bukaEdit(tugasDetail);
                }}
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
              >
                Edit Tugas
              </button>

              <button
                type="button"
                onClick={() => setTugasDetail(null)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PENILAIAN TUGAS */}
      {tugasPenilaian && (
        <ModalPenilaianTugas
          tugas={tugasPenilaian}
          id_kelas={id_kelas}
          onClose={() => setTugasPenilaian(null)}
        />
      )}

      {/* MODAL CHAT TUGAS */}
      {tugasChat && (
        <ModalChatTugas
          tugas={tugasChat}
          id_kelas={id_kelas}
          onClose={() => setTugasChat(null)}
        />
      )}

      {/* MODAL PREVIEW PDF */}
      {pdfPreview && (
        <ModalPreviewPdf
          file={pdfPreview}
          onClose={() => setPdfPreview(null)}
        />
      )}
    </div>
  );
}

export default TugasGuru;