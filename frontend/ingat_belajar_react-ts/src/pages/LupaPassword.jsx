import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  useLupaPassword,
  useVerifikasiOtp,
  useResetPasswordToken,
} from "../costomHook/Profile";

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

function LupaPassword() {
  const navigate = useNavigate();

  // Custom Hooks dari ProfileHook
  const { mutateAsync: kirimOtp, isPending: isSendingOtp } = useLupaPassword();
  const { mutateAsync: verifikasiOtp, isPending: isVerifyingOtp } =
    useVerifikasiOtp();
  const { mutateAsync: resetPasswordBaru, isPending: isResettingPassword } =
    useResetPasswordToken();

  // Tahap: 1 = Input Email, 2 = Input Kode OTP, 3 = Password Baru
  const [step, setStep] = useState(1);

  // State Data & Token
  const [email, setEmail] = useState("");
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [otpToken, setOtpToken] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [passwordBaru, setPasswordBaru] = useState("");
  const [konfirmasiPassword, setKonfirmasiPassword] = useState("");

  // State UI & Validasi
  const [showPassword, setShowPassword] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [formError, setFormError] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const otpRefs = useRef([]);

  // ==========================================
  // TIMER HITUNG MUNDUR KIRIM ULANG OTP
  // ==========================================

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  // ==========================================
  // TAHAP 1: SUBMIT EMAIL UNTUK KIRIM OTP
  // ==========================================

  const handleKirimOtp = async (e) => {
    e.preventDefault();
    setFormError({});
    setSubmitError("");
    setSuccessMessage("");

    const emailBersih = email.trim();

    if (!emailBersih) {
      setFormError({ email: "Email wajib diisi." });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailBersih)) {
      setFormError({ email: "Format email tidak valid." });
      return;
    }

    try {
      const response = await kirimOtp({ email: emailBersih });

      setOtpToken(response.otp_token);
      setOtpDigits(["", "", "", "", "", ""]);
      setCountdown(60);
      setSuccessMessage(
        response.message || "Kode OTP berhasil dikirim ke email Anda."
      );
      setStep(2);

      setTimeout(() => {
        otpRefs.current[0]?.focus();
      }, 100);
    } catch (error) {
      setSubmitError(getErrorMessage(error));
    }
  };

  // ==========================================
  // KIRIM ULANG OTP
  // ==========================================

  const handleKirimUlangOtp = async () => {
    if (countdown > 0 || isSendingOtp) return;

    setFormError({});
    setSubmitError("");
    setSuccessMessage("");

    try {
      const response = await kirimOtp({ email: email.trim() });

      setOtpToken(response.otp_token);
      setOtpDigits(["", "", "", "", "", ""]);
      setCountdown(60);
      setSuccessMessage("Kode OTP baru telah dikirim ke email Anda.");
      otpRefs.current[0]?.focus();
    } catch (error) {
      setSubmitError(getErrorMessage(error));
    }
  };

  // ==========================================
  // HANDLE INPUT 6 KOTAK OTP
  // ==========================================

  const handleOtpChange = (index, value) => {
    const angka = value.replace(/\D/g, "");
    if (!angka && value !== "") return;

    const terbaru = [...otpDigits];
    terbaru[index] = angka.slice(-1);
    setOtpDigits(terbaru);

    setFormError({});
    setSubmitError("");

    if (angka && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pasted) return;

    const terbaru = ["", "", "", "", "", ""];
    pasted.split("").forEach((digit, idx) => {
      terbaru[idx] = digit;
    });

    setOtpDigits(terbaru);
    setFormError({});
    setSubmitError("");

    const fokusIndex = Math.min(pasted.length, 5);
    otpRefs.current[fokusIndex]?.focus();
  };

  // ==========================================
  // TAHAP 2: VERIFIKASI KODE OTP
  // ==========================================

  const handleVerifikasiOtp = async (e) => {
    e.preventDefault();
    setFormError({});
    setSubmitError("");
    setSuccessMessage("");

    const kodeGabungan = otpDigits.join("");

    if (kodeGabungan.length !== 6) {
      setFormError({ otp: "Masukkan lengkap 6 digit kode OTP." });
      return;
    }

    try {
      const response = await verifikasiOtp({
        otp_token: otpToken,
        kode_otp: kodeGabungan,
      });

      setResetToken(response.reset_token);
      setSuccessMessage(
        response.message || "OTP valid. Silakan masukkan password baru."
      );
      setStep(3);
    } catch (error) {
      setSubmitError(getErrorMessage(error));
    }
  };

  // ==========================================
  // TAHAP 3: SIMPAN PASSWORD BARU
  // ==========================================

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setFormError({});
    setSubmitError("");
    setSuccessMessage("");

    const errors = {};

    if (!passwordBaru || passwordBaru.length < 6) {
      errors.passwordBaru = "Password baru minimal 6 karakter.";
    }

    if (konfirmasiPassword !== passwordBaru) {
      errors.konfirmasiPassword = "Konfirmasi password tidak cocok.";
    }

    if (Object.keys(errors).length > 0) {
      setFormError(errors);
      return;
    }

    try {
      const response = await resetPasswordBaru({
        reset_token: resetToken,
        password_baru: passwordBaru,
        konfirmasi_password: konfirmasiPassword,
      });

      setSuccessMessage(
        response.message ||
          "Password berhasil diperbarui. Mengalihkan ke login..."
      );

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      setSubmitError(getErrorMessage(error));
    }
  };

  // ==========================================
  // RENDER UI
  // ==========================================

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        {/* HEADER */}
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Lupa Password</h1>
          <p className="mt-1 text-sm text-gray-500">
            {step === 1 && "Masukkan email akun untuk menerima kode OTP."}
            {step === 2 && `Masukkan 6 digit kode OTP yang dikirim ke ${email}.`}
            {step === 3 && "Buat password baru untuk akun Anda."}
          </p>
        </div>

        {/* INDIKATOR LANGKAH */}
        <div className="mb-6 flex items-center justify-between text-xs font-medium">
          <span
            className={`rounded-full px-3 py-1 ${
              step >= 1
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            1. Email
          </span>
          <div className="mx-2 h-0.5 flex-1 bg-gray-200" />
          <span
            className={`rounded-full px-3 py-1 ${
              step >= 2
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            2. Kode OTP
          </span>
          <div className="mx-2 h-0.5 flex-1 bg-gray-200" />
          <span
            className={`rounded-full px-3 py-1 ${
              step >= 3
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            3. Password Baru
          </span>
        </div>

        {/* ALERT SUKSES */}
        {successMessage && (
          <div
            role="status"
            className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700"
          >
            {successMessage}
          </div>
        )}

        {/* ALERT ERROR */}
        {submitError && (
          <div
            role="alert"
            className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            {submitError}
          </div>
        )}

        {/* ======================================
            FORM TAHAP 1: INPUT EMAIL
        ====================================== */}
        {step === 1 && (
          <form onSubmit={handleKirimOtp} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-900">
                Email Terdaftar <span className="text-red-500">*</span>
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFormError({});
                  setSubmitError("");
                }}
                disabled={isSendingOtp}
                placeholder="nama@gmail.com"
                className={`w-full rounded-lg border bg-gray-50 p-2.5 text-sm text-gray-900 outline-none focus:ring-2 ${
                  formError.email
                    ? "border-red-500 focus:ring-red-200"
                    : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                }`}
              />

              {formError.email && (
                <p className="mt-1.5 text-sm text-red-600">{formError.email}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSendingOtp}
              className="w-full rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSendingOtp ? "Mengirim Kode OTP..." : "Kirim Kode OTP"}
            </button>
          </form>
        )}

        {/* ======================================
            FORM TAHAP 2: INPUT 6 DIGIT OTP
        ====================================== */}
        {step === 2 && (
          <form onSubmit={handleVerifikasiOtp} className="space-y-5">
            <div>
              <label className="mb-2 block text-center text-sm font-medium text-gray-900">
                Kode OTP (Berlaku 5 Menit)
              </label>

              <div
                onPaste={handleOtpPaste}
                className="flex justify-center gap-2 sm:gap-3"
              >
                {otpDigits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      otpRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    disabled={isVerifyingOtp}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    className={`h-12 w-11 rounded-lg border bg-gray-50 text-center text-lg font-bold text-gray-900 outline-none focus:ring-2 sm:w-12 ${
                      formError.otp
                        ? "border-red-500 focus:ring-red-200"
                        : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                    }`}
                  />
                ))}
              </div>

              {formError.otp && (
                <p className="mt-2 text-center text-sm text-red-600">
                  {formError.otp}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isVerifyingOtp}
              className="w-full rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isVerifyingOtp ? "Memverifikasi..." : "Verifikasi Kode OTP"}
            </button>

            {/* KIRIM ULANG & GANTI EMAIL */}
            <div className="flex items-center justify-between text-xs text-gray-500">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setSubmitError("");
                  setSuccessMessage("");
                }}
                className="font-medium text-gray-600 hover:text-blue-600"
              >
                ← Ganti Email
              </button>

              <button
                type="button"
                onClick={handleKirimUlangOtp}
                disabled={countdown > 0 || isSendingOtp}
                className="font-medium text-blue-600 hover:underline disabled:cursor-not-allowed disabled:text-gray-400"
              >
                {countdown > 0
                  ? `Kirim ulang dalam ${countdown}d`
                  : isSendingOtp
                  ? "Mengirim..."
                  : "Kirim Ulang OTP"}
              </button>
            </div>
          </form>
        )}

        {/* ======================================
            FORM TAHAP 3: PASSWORD BARU
        ====================================== */}
        {step === 3 && (
          <form onSubmit={handleResetPassword} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-900">
                Password Baru <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={passwordBaru}
                  onChange={(e) => {
                    setPasswordBaru(e.target.value);
                    setFormError((prev) => ({ ...prev, passwordBaru: "" }));
                    setSubmitError("");
                  }}
                  disabled={isResettingPassword}
                  placeholder="Minimal 6 karakter"
                  className={`w-full rounded-lg border bg-gray-50 p-2.5 pr-16 text-sm text-gray-900 outline-none focus:ring-2 ${
                    formError.passwordBaru
                      ? "border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-3 text-xs font-medium text-gray-500 hover:text-blue-600"
                >
                  {showPassword ? "Sembunyikan" : "Lihat"}
                </button>
              </div>

              {formError.passwordBaru && (
                <p className="mt-1.5 text-sm text-red-600">
                  {formError.passwordBaru}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-900">
                Konfirmasi Password Baru <span className="text-red-500">*</span>
              </label>

              <input
                type={showPassword ? "text" : "password"}
                value={konfirmasiPassword}
                onChange={(e) => {
                  setKonfirmasiPassword(e.target.value);
                  setFormError((prev) => ({
                    ...prev,
                    konfirmasiPassword: "",
                  }));
                  setSubmitError("");
                }}
                disabled={isResettingPassword}
                placeholder="Ulangi password baru"
                className={`w-full rounded-lg border bg-gray-50 p-2.5 text-sm text-gray-900 outline-none focus:ring-2 ${
                  formError.konfirmasiPassword
                    ? "border-red-500 focus:ring-red-200"
                    : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                }`}
              />

              {formError.konfirmasiPassword && (
                <p className="mt-1.5 text-sm text-red-600">
                  {formError.konfirmasiPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isResettingPassword}
              className="w-full rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isResettingPassword ? "Menyimpan..." : "Simpan Password Baru"}
            </button>
          </form>
        )}

        {/* FOOTER KEMBALI KE LOGIN */}
        <div className="mt-6 border-t border-gray-100 pt-4 text-center">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-sm font-medium text-gray-600 hover:text-blue-600"
          >
            ← Kembali ke Halaman Login
          </button>
        </div>
      </div>
    </div>
  );
}

export default LupaPassword;