import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useKelasMurid from "../../costomHook/CostomhookMurid/KelasMurid";

// ==========================================
// INITIAL FORM
// ==========================================

const initialForm = {
  kode_kelas: "",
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

function KelasMurid() {
  const navigate = useNavigate();

  // Custom Hook
  const {
    kelas = [],
    isLoading,
    isError,
    error,
    gabungKelas,
    isJoining,
  } = useKelasMurid();

  // State Form
  const [formData, setFormData] = useState(initialForm);

  // State tampilan form gabung kelas
  const [showForm, setShowForm] = useState(false);

  // State detail kelas
  const [detailKelas, setDetailKelas] = useState(null);

  // State validasi
  const [formError, setFormError] = useState({});

  // State notifikasi
  const [successMessage, setSuccessMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  // ==========================================
  // HANDLE INPUT
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value.toUpperCase(),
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
    const kodeKelas = formData.kode_kelas.trim();

    if (!kodeKelas) {
      errors.kode_kelas = "Kode kelas wajib diisi.";
    } else if (kodeKelas.length > 20) {
      errors.kode_kelas = "Kode kelas maksimal 20 karakter.";
    } else if (!/^[A-Z0-9]+$/i.test(kodeKelas)) {
      errors.kode_kelas = "Kode kelas hanya boleh berisi huruf dan angka.";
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
    setShowForm(false);
  };

  // ==========================================
  // BUKA FORM GABUNG KELAS
  // ==========================================

  const handleOpenJoin = () => {
    setFormData(initialForm);
    setFormError({});
    setSubmitError("");
    setSuccessMessage("");
    setShowForm(true);
  };

  // ==========================================
  // MASUK KE HALAMAN KELAS
  // ==========================================

  const handleMasukKelas = (id_kelas) => {
    try {
      if (typeof id_kelas !== "string" || !id_kelas.trim()) {
        setSubmitError("ID kelas tidak valid. Silakan muat ulang halaman.");
        return;
      }

      navigate(`/DashboardMurid/MenuKelas/${encodeURIComponent(id_kelas)}`);
    } catch (err) {
      console.error("Error navigasi kelas:", err);
      setSubmitError("Gagal membuka kelas. Silakan coba kembali.");
    }
  };

  // ==========================================
  // SUBMIT GABUNG KELAS
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSuccessMessage("");
    setSubmitError("");

    if (!validateForm()) return;

    const payload = {
      kode_kelas: formData.kode_kelas.trim().toUpperCase(),
    };

    try {
      const response = await gabungKelas(payload);

      setSuccessMessage(
        response?.message || "Berhasil bergabung ke kelas."
      );

      resetForm();
    } catch (err) {
      console.error("Error gabung kelas:", err);
      setSubmitError(getErrorMessage(err));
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
    } catch (err) {
      console.error("Error copy kode:", err);
      setCopyMessage("Gagal menyalin kode. Silakan salin secara manual.");
    }

    setTimeout(() => {
      setCopyMessage("");
    }, 3000);
  };

  // ==========================================
  // RENDER FORM GABUNG KELAS
  // ==========================================

  const renderForm = () => (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Input Kode Kelas */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-900">
          Kode Kelas <span className="text-red-500">*</span>
        </label>

        <input
          type="text"
          name="kode_kelas"
          value={formData.kode_kelas}
          onChange={handleChange}
          maxLength={20}
          disabled={isJoining}
          placeholder="Contoh: A1B2C3"
          className={`w-full rounded-lg border bg-gray-50 p-3 font-semibold tracking-widest uppercase outline-none focus:ring-2 ${
            formError.kode_kelas
              ? "border-red-500 focus:ring-red-200"
              : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
          }`}
        />

        {formError.kode_kelas && (
          <p className="mt-2 text-sm text-red-600">{formError.kode_kelas}</p>
        )}

        <p className="mt-1.5 text-xs text-gray-400">
          Masukkan kode kelas yang diberikan oleh guru kamu.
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
          disabled={isJoining}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
        >
          Batal
        </button>

        <button
          type="submit"
          disabled={isJoining}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isJoining ? "Memproses..." : "Gabung Kelas"}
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
        <p className="text-sm text-gray-500">Memuat data kelas...</p>
      </div>
    );
  }

  // ==========================================
  // ERROR AMBIL DATA
  // ==========================================

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4">
        <p className="text-center text-red-600">{getErrorMessage(error)}</p>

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
            <h1 className="text-2xl font-bold text-gray-900">Kelas Saya</h1>
            <p className="mt-1 text-sm text-gray-500">
              Gabung ke kelas baru dengan kode kelas atau akses kelas yang sudah
              diikuti.
            </p>
          </div>

          {!showForm && (
            <button
              onClick={handleOpenJoin}
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
            >
              <span className="text-lg">+</span>
              Gabung Kelas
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

        {/* FORM GABUNG KELAS */}
        {showForm && (
          <div className="mb-7 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Gabung ke Kelas
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Masukkan kode unik kelas untuk bergabung sebagai murid.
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
                Daftar Kelas Diikuti
              </h2>

              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                {kelas.length} Kelas
              </span>
            </div>

            {kelas.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
                <p className="font-medium text-gray-700">
                  Belum bergabung di kelas mana pun
                </p>

                <p className="mt-2 text-sm text-gray-500">
                  Klik tombol Gabung Kelas dan masukkan kode dari guru kamu.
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
                        📚
                      </div>

                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        Tergabung
                      </span>
                    </div>

                    {/* NAMA KELAS */}
                    <h3 className="text-lg font-semibold text-gray-900">
                      {item.nama_kelas || "Kelas tanpa nama"}
                    </h3>

                    {/* NAMA GURU */}
                    <p className="mt-1 text-xs font-medium text-blue-600">
                      Pengajar: {item.nama_guru || "Guru"}
                    </p>

                    {/* DESKRIPSI */}
                    <p className="mt-2 min-h-12 text-sm leading-relaxed text-gray-500">
                      {item.deskripsi || "Tidak ada deskripsi kelas."}
                    </p>

                    {/* JUMLAH MURID */}
                    <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-4 text-sm text-gray-500">
                      <span>👥</span>
                      {item.jumlah_murid ?? 0} / {item.maksimal_murid ?? 0} murid
                    </div>

                    {/* KODE GABUNG */}
                    <div className="mt-4 rounded-lg border border-dashed border-blue-200 bg-blue-50 p-3">
                      <p className="mb-2 text-xs font-medium text-gray-500">
                        KODE KELAS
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
                          <span className="mr-1">📋</span>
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
                        className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <span>Masuk Kelas</span>
                        <span>→</span>
                      </button>

                      {/* DETAIL */}
                      <button
                        type="button"
                        onClick={() => setDetailKelas(item)}
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                      >
                        Detail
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
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600"
          >
            ← Kembali
          </button>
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
              <h2 className="text-xl font-bold text-gray-900">Detail Kelas</h2>

              <button
                type="button"
                onClick={() => setDetailKelas(null)}
                className="rounded-lg px-3 py-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
              >
                ✕
              </button>
            </div>

            {/* ISI DETAIL */}
            <div className="mt-5 space-y-5">
              <div>
                <p className="text-sm text-gray-500">Nama Kelas</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {detailKelas.nama_kelas}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Guru Pengajar</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {detailKelas.nama_guru || "Guru"}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Deskripsi Kelas</p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
                  {detailKelas.deskripsi || "Tidak ada deskripsi kelas."}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Kapasitas Murid</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {detailKelas.jumlah_murid ?? 0} /{" "}
                  {detailKelas.maksimal_murid} murid
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Kode Kelas</p>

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
                    📋 Salin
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

export default KelasMurid