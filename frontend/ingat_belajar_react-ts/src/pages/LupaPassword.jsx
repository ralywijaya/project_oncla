import { useState } from "react";
import { Link } from "react-router-dom";
import { useLupaPassword } from "../costomHook/Profile";

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Gagal memproses permintaan lupa password."
  );
};

function LupaPassword() {
  const lupaPasswordMutation = useLupaPassword();

  const [email, setEmail] = useState("");
  const [errorInput, setErrorInput] = useState("");
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanError, setPesanError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (lupaPasswordMutation.isPending) return;

    if (!email.trim()) {
      setErrorInput("Email wajib diisi.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorInput("Format email tidak valid.");
      return;
    }

    setErrorInput("");
    setPesanError("");
    setPesanSukses("");

    try {
      const res = await lupaPasswordMutation.mutateAsync({
        email: email.trim(),
      });

      setPesanSukses(
        res?.message ||
          "Tautan reset password telah dikirim ke email Anda. Silakan periksa kotak masuk atau folder spam."
      );
      setEmail("");
    } catch (err) {
      setPesanError(getErrorMessage(err));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <Link
            to="/login"
            className="text-xs font-medium text-blue-600 hover:underline"
          >
            â† Kembali ke Login
          </Link>

          <h1 className="mt-3 text-xl font-bold text-gray-900">
            Lupa Password
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Masukkan email yang terdaftar. Kami akan mengirimkan tautan untuk mengatur ulang password Anda.
          </p>
        </div>

        {pesanSukses && (
          <div className="mb-5 rounded-lg border border-blue-200 bg-blue-50 p-3.5 text-sm text-blue-800">
            {pesanSukses}
          </div>
        )}

        {pesanError && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
            {pesanError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Email Terdaftar <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrorInput("");
                setPesanError("");
              }}
              disabled={lupaPasswordMutation.isPending}
              placeholder="nama@email.com"
              className={`w-full rounded-lg border bg-gray-50 p-3 text-sm outline-none focus:ring-2 ${
                errorInput
                  ? "border-red-500 focus:ring-red-200"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
              }`}
            />
            {errorInput && (
              <p className="mt-1 text-xs text-red-600">{errorInput}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={lupaPasswordMutation.isPending}
            className="w-full rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {lupaPasswordMutation.isPending
              ? "Mengirim Email..."
              : "Kirim Tautan Reset Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default LupaPassword;