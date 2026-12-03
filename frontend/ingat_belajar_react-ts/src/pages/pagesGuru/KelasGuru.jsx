
import { useState } from "react";
import useKelasGuru from "../../costomHook/KelasGuru";
import { useNavigate } from "react-router-dom";
import { FiBookOpen, FiUsers, FiArrowRight, FiX } from "react-icons/fi";

// ==========================================
// INITIAL FORM
// ==========================================

const initialForm = {
  nama_kelas: "",
  deskripsi: "",
  maksimal_murid: "",
};

// ==========================================
// HELPER ERROR
// ==========================================

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Terjadi kesalahan. Silakan coba kembali."
  );
};

// ==========================================
// COMPONENT
// ==========================================

function KelasGuru() {
  const navigate = useNavigate();

  // Custom Hook
  const {
    kelas = [],
    isLoading,
    isError,
    error,
    buatKelas,
    isCreating,
    editKelas,
    isUpdating,
  } = useKelasGuru();

  // State Form
  const [formData, setFormData] = useState(initialForm);

  // State kelas yang sedang diedit
  const [editId, setEditId] = useState(null);

  // State tampilan form
  const [showForm, setShowForm] = useState(false);

  // State detail kelas
  const [detailKelas, setDetailKelas] = useState(null);

  // State validasi
  const [formError, setFormError] = useState({});

  // State notifikasi
  const [successMessage, setSuccessMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  const isEditing = Boolean(editId);
  const isSaving = isCreating || isUpdating;

  // ==========================================
  // HANDLE INPUT
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFormError((prev) => ({
      ...prev,
      [name]: "",
    }));

    setSubmitError("");
    setSuccessMessage("");
  };

  // ==========================================
  // VALIDASI FORM
  // ==========================================

  const validateForm = () => {
    const errors = {};

    const namaKelas = formData.nama_kelas.trim();
    const maksimal = Number(formData.maksimal_murid);

    if (!namaKelas) {
      errors.nama_kelas = "Nama kelas wajib diisi.";
    } else if (namaKelas.length > 100) {
      errors.nama_kelas = "Nama kelas maksimal 100 karakter.";
    }

    if (
      formData.maksimal_murid === "" ||
      !Number.isInteger(maksimal) ||
      maksimal <= 0 ||
      maksimal > 200
    ) {
      errors.maksimal_murid =
        "Maksimal murid harus berupa angka bulat antara 1 sampai 200.";
    }

    setFormError(errors);

    return Object.keys(errors).length === 0;
  };

  // ==========================================
  // RESET FORM
  // ==========================================

  const resetForm = () => {
    setFormData(initialForm);
    setFormError({});
    setSubmitError("");
    setEditId(null);
    setShowForm(false);
  };

  // ==========================================
  // BUKA FORM CREATE
  // ==========================================

  const handleCreate = () => {
    setFormData(initialForm);
    setFormError({});
    setSubmitError("");
    setSuccessMessage("");
    setEditId(null);
    setShowForm(true);
  };

  // ==========================================
  // BUKA FORM EDIT
  // ==========================================

  const handleEdit = (item) => {
    if (!item?.id_kelas) {
      setSubmitError("ID kelas tidak ditemukan.");
      return;
    }

    setFormData({
      nama_kelas: item.nama_kelas || "",
      deskripsi: item.deskripsi || "",
      maksimal_murid: String(item.maksimal_murid ?? ""),
    });

    setEditId(item.id_kelas);
    setFormError({});
    setSubmitError("");
    setSuccessMessage("");
    setDetailKelas(null);
    setShowForm(true);
  };

  // ==========================================
  // MASUK KE HALAMAN KELAS
  // ==========================================

  const handleMasukKelas = (id_kelas) => {
    try {
      // Validasi ID kelas
      if (
        typeof id_kelas !== "string" ||
        !id_kelas.trim()
      ) {
        setSubmitError(
          "ID kelas tidak valid. Silakan muat ulang halaman."
        );
        return;
      }

      // Navigasi ke halaman MenuKelas dengan parameter id_kelas
      navigate(`/DashboardGuru/MenuKelas/${encodeURIComponent(id_kelas)}/PageDaftarMurid`);
    } catch (error) {
      console.error("Error navigasi kelas:", error);

      setSubmitError(
        "Gagal membuka kelas. Silakan coba kembali."
      );
    }
  };

  // ==========================================
  // SUBMIT FORM
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSuccessMessage("");
    setSubmitError("");

    if (!validateForm()) return;

    const payload = {
      nama_kelas: formData.nama_kelas.trim(),
      deskripsi: formData.deskripsi.trim(),
      maksimal_murid: Number(formData.maksimal_murid),
    };

    try {
      if (isEditing) {
        await editKelas({
          id_kelas: editId,
          data: payload,
        });
      } else {
        await buatKelas(payload);
      }

      setSuccessMessage(
        isEditing
          ? "Kelas berhasil diperbarui."
          : "Kelas berhasil dibuat."
      );

      resetForm();
    } catch (error) {
      console.error("Error submit kelas:", error);
      setSubmitError(getErrorMessage(error));
    }
  };

  // ==========================================
  // SALIN KODE GABUNG
  // ==========================================

  const handleCopyCode = async (kode) => {
    if (!kode || typeof kode !== "string") {
      setCopyMessage("Kode gabung tidak tersedia.");
      return;
    }

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard tidak didukung browser.");
      }

      await navigator.clipboard.writeText(kode);

      setCopyMessage(`Kode ${kode} berhasil disalin!`);
    } catch (error) {
      console.error("Error copy kode:", error);

      setCopyMessage(
        "Gagal menyalin kode. Silakan salin secara manual."
      );
    }

    setTimeout(() => {
      setCopyMessage("");
    }, 3000);
  };

  // ==========================================
  // RENDER FORM
  // ==========================================

  const renderForm = () => (
    <form onSubmit={handleSubmit} className="space-y-5">

      {/* Nama Kelas */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-900">
          Nama Kelas
        </label>

        <input
          type="text"
          name="nama_kelas"
          value={formData.nama_kelas}
          onChange={handleChange}
          maxLength={100}
          placeholder="Contoh: Fullstack Web Development"
          className={`w-full rounded-lg border bg-gray-50 p-3 text-sm outline-none focus:ring-2 ${
            formError.nama_kelas
              ? "border-red-500 focus:ring-red-200"
              : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
          }`}
        />

        {formError.nama_kelas && (
          <p className="mt-2 text-sm text-red-600">
            {formError.nama_kelas}
          </p>
        )}
      </div>

      {/* Deskripsi */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-900">
          Deskripsi Kelas
        </label>

        <textarea
          name="deskripsi"
          rows={3}
          value={formData.deskripsi}
          onChange={handleChange}
          placeholder="Masukkan deskripsi kelas..."
          className="w-full resize-none rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
        />
      </div>

      {/* Maksimal Murid */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-900">
          Jumlah Maksimal Murid
        </label>

        <input
          type="number"
          min="1"
          max="200"
          step="1"
          name="maksimal_murid"
          value={formData.maksimal_murid}
          onChange={handleChange}
          placeholder="Contoh: 30"
          className={`w-full rounded-lg border bg-gray-50 p-3 text-sm outline-none focus:ring-2 ${
            formError.maksimal_murid
              ? "border-red-500 focus:ring-red-200"
              : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
          }`}
        />

        {formError.maksimal_murid && (
          <p className="mt-2 text-sm text-red-600">
            {formError.maksimal_murid}
          </p>
        )}

        <p className="mt-1 text-xs text-gray-400">
          Maksimal jumlah murid adalah 200 orang.
        </p>
      </div>

      {/* Error Backend */}
      {submitError && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
        >
          {submitError}
        </div>
      )}

      {/* Tombol */}
      <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">

        <button
          type="button"
          onClick={resetForm}
          disabled={isSaving}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
        >
          Batal
        </button>

        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving
            ? "Memproses..."
            : isEditing
              ? "Simpan Perubahan"
              : "Buat Kelas"}
        </button>

      </div>
    </form>
  );

  // ==========================================
  // LOADING
  // ==========================================

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-gray-500">
          Memuat data kelas...
        </p>
      </div>
    );
  }

  // ==========================================
  // ERROR AMBIL DATA
  // ==========================================

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4">

        <p className="text-center text-red-600">
          {getErrorMessage(error)}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          Coba Lagi
        </button>

      </div>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">

      <div className="mx-auto max-w-5xl">

        {/* HEADER */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Halaman Kelas
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Kelola kelas dan informasi pembelajaran.
            </p>
          </div>

          {!showForm && (
            <button
              onClick={handleCreate}
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
            >
              <span className="text-lg">+</span>
              Create Kelas
            </button>
          )}

        </div>

        {/* NOTIFIKASI SUKSES */}
        {successMessage && (
          <div className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {successMessage}
          </div>
        )}

        {/* NOTIFIKASI ERROR NAVIGASI */}
        {submitError && !showForm && (
          <div
            role="alert"
            className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            {submitError}
          </div>
        )}

        {/* NOTIFIKASI COPY */}
        {copyMessage && (
          <div className="mb-5 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
            {copyMessage}
          </div>
        )}

        {/* FORM CREATE / EDIT */}
        {showForm && (
          <div className="mb-7 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                {isEditing
                  ? "Edit Informasi Kelas"
                  : "Buat Kelas Baru"}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {isEditing
                  ? "Perbarui informasi kelas kamu."
                  : "Lengkapi informasi untuk membuat kelas."}
              </p>
            </div>

            {renderForm()}

          </div>
        )}

        {/* DAFTAR KELAS */}
        {!showForm && (
          <>

            <div className="mb-5 flex items-center justify-between">

              <h2 className="text-lg font-semibold text-gray-900">
                Daftar Kelas
              </h2>

              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                {kelas.length} Kelas
              </span>

            </div>

            {kelas.length === 0 ? (

              <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">

                <p className="font-medium text-gray-700">
                  Belum ada kelas
                </p>

                <p className="mt-2 text-sm text-gray-500">
                  Klik Create Kelas untuk membuat kelas pertama.
                </p>

              </div>

            ) : (

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                {kelas.map((item) => (

                  <div
                    key={item.id_kelas}
                    className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >

                    {/* HEADER CARD */}
                    <div className="mb-4 flex items-start justify-between">

                      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-xl text-blue-600">
                        <FiBookOpen aria-hidden="true" className="h-5 w-5" />
                      </div>

                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        Aktif
                      </span>

                    </div>

                    {/* NAMA KELAS */}
                    <h3 className="text-lg font-semibold text-gray-900">
                      {item.nama_kelas || "Kelas tanpa nama"}
                    </h3>

                    {/* DESKRIPSI */}
                    <p className="mt-2 min-h-12 text-sm leading-relaxed text-gray-500">
                      {item.deskripsi || "Tidak ada deskripsi kelas."}
                    </p>

                    {/* MAKSIMAL MURID */}
                    <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-4 text-sm text-gray-500">
                      <FiUsers aria-hidden="true" className="h-4 w-4" />
                      Maksimal {item.maksimal_murid ?? 0} murid
                    </div>

                    {/* KODE GABUNG */}
                    <div className="mt-4 rounded-lg border border-dashed border-blue-200 bg-blue-50 p-3">

                      <p className="mb-2 text-xs font-medium text-gray-500">
                        KODE GABUNG KELAS
                      </p>

                      <div className="flex items-center justify-between gap-3">

                        <span className="break-all font-bold tracking-widest text-blue-700">
                          {item.kode_gabung || "-"}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleCopyCode(item.kode_gabung)}
                          disabled={!item.kode_gabung}
                          className="shrink-0 rounded-lg bg-white px-3 py-2 text-xs font-medium text-blue-600 shadow-sm hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <FiBookOpen aria-hidden="true" className="mr-1 inline h-3.5 w-3.5" />
                          Salin
                        </button>

                      </div>

                    </div>

                    {/* TOMBOL AKSI */}
                    <div className="mt-5 grid grid-cols-2 gap-2">

                      {/* TOMBOL MASUK */}
                      <button
                        type="button"
                        onClick={() => handleMasukKelas(item.id_kelas)}
                        disabled={!item.id_kelas}
                        className="col-span-2 flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <span>Masuk Kelas</span>
                        <FiArrowRight aria-hidden="true" className="h-4 w-4" />
                      </button>

                      {/* DETAIL */}
                      <button
                        type="button"
                        onClick={() => setDetailKelas(item)}
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                      >
                        Detail
                      </button>

                      {/* EDIT */}
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                      >
                        Edit Kelas
                      </button>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </>
        )}

        {/* KEMBALI */}
        <div className="mt-8 border-t border-gray-200 pt-5">

       

        </div>

      </div>

      {/* ======================================
          MODAL DETAIL KELAS
      ====================================== */}

      {detailKelas && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6"
          onClick={() => setDetailKelas(null)}
        >

          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* HEADER MODAL */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">

              <h2 className="text-xl font-bold text-gray-900">
                Detail Kelas
              </h2>

              <button
                type="button"
                onClick={() => setDetailKelas(null)}
                className="rounded-lg px-3 py-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
              >
                X
              </button>

            </div>

            {/* ISI DETAIL */}
            <div className="mt-5 space-y-5">

              <div>
                <p className="text-sm text-gray-500">
                  Nama Kelas
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {detailKelas.nama_kelas}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Deskripsi Kelas
                </p>

                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
                  {detailKelas.deskripsi || "Tidak ada deskripsi kelas."}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Jumlah Maksimal Murid
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {detailKelas.maksimal_murid} murid
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Kode Gabung
                </p>

                <div className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-dashed border-blue-200 bg-blue-50 p-3">

                  <span className="break-all font-bold tracking-widest text-blue-700">
                    {detailKelas.kode_gabung || "-"}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleCopyCode(detailKelas.kode_gabung)}
                    disabled={!detailKelas.kode_gabung}
                    className="shrink-0 rounded-lg bg-white px-3 py-2 text-xs font-medium text-blue-600 shadow-sm hover:bg-blue-100 disabled:opacity-50"
                  >
                     Salin
                  </button>

                </div>
              </div>

            </div>

            {/* FOOTER MODAL */}
            <button
              type="button"
              onClick={() => setDetailKelas(null)}
              className="mt-6 w-full rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Tutup
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default KelasGuru;
