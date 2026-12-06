import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useGantiEmail } from "../costomHook/Profile";

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Gagal mengganti email. Silakan coba kembali."
  );
};

function GantiEmail() {
  const navigate = useNavigate();
  const gantiEmailMutation = useGantiEmail();

  const [form, setForm] = useState({
    email_lama: "",
    password: "",
    email_baru: "",
  });

  const [error, setError] = useState({});
  const [pesanError, setPesanError] = useState("");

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

  const validasiForm = () => {
    const errorBaru = {};

    if (!form.email_lama.trim()) {
      errorBaru.email_lama = "Email saat ini wajib diisi.";
    }

    if (!form.password) {
      errorBaru.password = "Password wajib diisi untuk verifikasi.";
    }

    if (!form.email_baru.trim()) {
      errorBaru.email_baru = "Email baru wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email_baru.trim())) {
      errorBaru.email_baru = "Format email baru tidak valid.";
    }

    setError(errorBaru);
    return Object.keys(errorBaru).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (gantiEmailMutation.isPending) return;
    if (!validasiForm()) return;

    setPesanError("");

    try {
      await gantiEmailMutation.mutateAsync({
        email_lama: form.email_lama.trim(),
        password: form.password,
        email_baru: form.email_baru.trim(),
      });

      // Hapus token lama dan arahkan ke halaman login untuk memperbarui token
      localStorage.removeItem("token");
      alert(
        "Email berhasil diubah! Silakan login kembali menggunakan email baru."
      );
      navigate("/login");
    } catch (err) {
      setPesanError(getErrorMessage(err));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <Link
            to={-1}
            className="text-xs font-medium text-blue-600 hover:underline"
          >
            Kembali
          </Link>

          <h1 className="mt-3 text-xl font-bold text-gray-900">Ganti Email</h1>
          <p className="mt-1 text-sm text-gray-500">
            Masukkan email saat ini dan password akun untuk memverifikasi
            perubahan email.
          </p>
        </div>

        {pesanError && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {pesanError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email Lama */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Email Saat Ini <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="email_lama"
              value={form.email_lama}
              onChange={handleChange}
              disabled={gantiEmailMutation.isPending}
              placeholder="nama@email.com"
              className={`w-full rounded-lg border bg-gray-50 p-3 text-sm outline-none focus:ring-2 ${
                error.email_lama
                  ? "border-red-500 focus:ring-red-200"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
              }`}
            />
            {error.email_lama && (
              <p className="mt-1 text-xs text-red-600">{error.email_lama}</p>
            )}
          </div>

          {/* Password Verifikasi */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Password Akun <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              disabled={gantiEmailMutation.isPending}
              placeholder="Masukkan password saat ini"
              className={`w-full rounded-lg border bg-gray-50 p-3 text-sm outline-none focus:ring-2 ${
                error.password
                  ? "border-red-500 focus:ring-red-200"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
              }`}
            />
            {error.password && (
              <p className="mt-1 text-xs text-red-600">{error.password}</p>
            )}
          </div>

          {/* Email Baru */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Email Baru <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="email_baru"
              value={form.email_baru}
              onChange={handleChange}
              disabled={gantiEmailMutation.isPending}
              placeholder="emailbaru@email.com"
              className={`w-full rounded-lg border bg-gray-50 p-3 text-sm outline-none focus:ring-2 ${
                error.email_baru
                  ? "border-red-500 focus:ring-red-200"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
              }`}
            />
            {error.email_baru && (
              <p className="mt-1 text-xs text-red-600">{error.email_baru}</p>
            )}
          </div>

          <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-800">
            Setelah email berhasil diubah, kamu akan keluar otomatis dan diminta
            login kembali untuk memperbarui sesi.
          </div>

          <button
            type="submit"
            disabled={gantiEmailMutation.isPending}
            className="w-full rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {gantiEmailMutation.isPending
              ? "Memproses..."
              : "Simpan Email Baru"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default GantiEmail;
