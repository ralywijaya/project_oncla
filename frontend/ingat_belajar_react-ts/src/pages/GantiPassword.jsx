import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useGantiPassword } from "../costomHook/Profile";

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Gagal mengganti password. Silakan coba kembali."
  );
};

function GantiPassword() {
  const navigate = useNavigate();
  const gantiPasswordMutation = useGantiPassword();

  const [form, setForm] = useState({
    email: "",
    password_lama: "",
    password_baru: "",
    konfirmasi_password: "",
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

    if (!form.email.trim()) {
      errorBaru.email = "Email akun wajib diisi.";
    }

    if (!form.password_lama) {
      errorBaru.password_lama = "Password saat ini wajib diisi.";
    }

    if (!form.password_baru) {
      errorBaru.password_baru = "Password baru wajib diisi.";
    } else if (form.password_baru.length < 6) {
      errorBaru.password_baru = "Password baru minimal 6 karakter.";
    }

    if (form.konfirmasi_password !== form.password_baru) {
      errorBaru.konfirmasi_password = "Konfirmasi password tidak cocok.";
    }

    setError(errorBaru);
    return Object.keys(errorBaru).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (gantiPasswordMutation.isPending) return;
    if (!validasiForm()) return;

    setPesanError("");

    try {
      await gantiPasswordMutation.mutateAsync({
        email: form.email.trim(),
        password_lama: form.password_lama,
        password_baru: form.password_baru,
      });

      // Hapus token dan arahkan ke login ulang
      localStorage.removeItem("token");
      alert(
        "Password berhasil diperbarui! Silakan login kembali menggunakan password baru."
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
            to="/profile-guru"
            className="text-xs font-medium text-blue-600 hover:underline"
          >
            â† Kembali ke Profil
          </Link>

          <h1 className="mt-3 text-xl font-bold text-gray-900">
            Ganti Password
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Verifikasi email dan password lama Anda sebelum membuat password baru.
          </p>
        </div>

        {pesanError && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {pesanError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Email Akun <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              disabled={gantiPasswordMutation.isPending}
              placeholder="nama@email.com"
              className={`w-full rounded-lg border bg-gray-50 p-3 text-sm outline-none focus:ring-2 ${
                error.email
                  ? "border-red-500 focus:ring-red-200"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
              }`}
            />
            {error.email && (
              <p className="mt-1 text-xs text-red-600">{error.email}</p>
            )}
          </div>

          {/* Password Lama */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Password Saat Ini <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              name="password_lama"
              value={form.password_lama}
              onChange={handleChange}
              disabled={gantiPasswordMutation.isPending}
              placeholder="Masukkan password lama"
              className={`w-full rounded-lg border bg-gray-50 p-3 text-sm outline-none focus:ring-2 ${
                error.password_lama
                  ? "border-red-500 focus:ring-red-200"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
              }`}
            />
            {error.password_lama && (
              <p className="mt-1 text-xs text-red-600">{error.password_lama}</p>
            )}
          </div>

          {/* Password Baru */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Password Baru <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              name="password_baru"
              value={form.password_baru}
              onChange={handleChange}
              disabled={gantiPasswordMutation.isPending}
              placeholder="Minimal 6 karakter"
              className={`w-full rounded-lg border bg-gray-50 p-3 text-sm outline-none focus:ring-2 ${
                error.password_baru
                  ? "border-red-500 focus:ring-red-200"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
              }`}
            />
            {error.password_baru && (
              <p className="mt-1 text-xs text-red-600">{error.password_baru}</p>
            )}
          </div>

          {/* Konfirmasi Password Baru */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Ulangi Password Baru <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              name="konfirmasi_password"
              value={form.konfirmasi_password}
              onChange={handleChange}
              disabled={gantiPasswordMutation.isPending}
              placeholder="Ketik ulang password baru"
              className={`w-full rounded-lg border bg-gray-50 p-3 text-sm outline-none focus:ring-2 ${
                error.konfirmasi_password
                  ? "border-red-500 focus:ring-red-200"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
              }`}
            />
            {error.konfirmasi_password && (
              <p className="mt-1 text-xs text-red-600">
                {error.konfirmasi_password}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500">Lupa password saat ini?</span>
            <Link
              to="/lupa-password"
              className="font-semibold text-blue-600 hover:underline"
            >
              Reset via Email â†’
            </Link>
          </div>

          <button
            type="submit"
            disabled={gantiPasswordMutation.isPending}
            className="w-full rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {gantiPasswordMutation.isPending
              ? "Menyimpan..."
              : "Perbarui Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default GantiPassword;