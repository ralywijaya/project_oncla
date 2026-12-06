import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import OnclaLogo from "../components/OnclaLogo";
import { LoginUser } from "../costomHook/LoginAkunHook";

// ==========================================
// INITIAL FORM
// ==========================================

const initialForm = {
  email: "",
  password: "",
  remember: false,
};

// ==========================================
// HELPER ERROR
// ==========================================

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Terjadi kesalahan pada server. Silakan coba lagi."
  );
};

// ==========================================
// COMPONENT
// ==========================================

function Login() {
  const navigate = useNavigate();
  const clearCookiePromiseRef = useRef(null);

  // State Form
  const [formData, setFormData] = useState(initialForm);

  // State Tampilan Password
  const [showPassword, setShowPassword] = useState(false);

  // State Validasi & Request
  const [formError, setFormError] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);

  // ==========================================
  // BERSIHKAN COOKIE LAMA SAAT MASUK LOGIN
  // ==========================================

  useEffect(() => {
    const requestHapusCookie = api
      .post("/Logout/HapusCookieLogout")
      .catch(() => {
        // Abaikan agar pengunjung yang belum login tidak melihat error palsu
      });

    clearCookiePromiseRef.current = requestHapusCookie;
  }, []);

  // ==========================================
  // HANDLE INPUT
  // ==========================================

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setFormError((prev) => ({
      ...prev,
      [name]: "",
    }));

    setSubmitError("");
  };

  // ==========================================
  // VALIDASI FORM
  // ==========================================

  const validateForm = () => {
    const errors = {};
    const email = formData.email.trim();

    if (!email) {
      errors.email = "Email wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Format email tidak valid.";
    }

    if (!formData.password.trim()) {
      errors.password = "Password wajib diisi.";
    }

    setFormError(errors);

    return Object.keys(errors).length === 0;
  };

  // ==========================================
  // HANDLE LOGIN
  // ==========================================

  const handleLogin = async (e) => {
    e.preventDefault();

    setSubmitError("");

    if (!validateForm()) return;

    const payload = {
      email: formData.email.trim(),
      password: formData.password,
    };

    try {
      setLoading(true);

      // Pastikan pembersihan cookie lama selesai sebelum cookie baru ditulis
      if (clearCookiePromiseRef.current) {
        await clearCookiePromiseRef.current;
      }

      const response = await LoginUser(payload);
      const peran = response?.peran;

      if (!peran) {
        throw new Error("Peran akun tidak ditemukan.");
      }

      if (peran === "GURU") {
        navigate("/DashboardGuru/MenuGuru");
      } else if (peran === "MURID") {
        navigate("/DashboardMurid/MenuMurid");
      } else {
        throw new Error("Peran akun tidak dikenali.");
      }
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <section className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto flex min-h-screen flex-col items-center justify-center px-6 py-8">
        {/* Brand Logo & Nama */}
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-3 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
        >
          <OnclaLogo className="h-11 w-12" />

          <div className="flex flex-col">
            <span className="text-3xl font-bold leading-none tracking-[-0.03em] text-[#23284A] dark:text-white">
              oncla
            </span>
            <span className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
              Online Classroom
            </span>
          </div>
        </Link>

        <div className="w-full rounded-lg bg-white shadow dark:border dark:border-gray-700 dark:bg-gray-800 sm:max-w-md xl:p-0">
          <div className="space-y-4 p-6 sm:p-8 md:space-y-6">
            <h1 className="text-xl font-bold leading-tight tracking-tight text-gray-900 dark:text-white md:text-2xl">
              Sign in to your account
            </h1>

            <form
              onSubmit={handleLogin}
              noValidate
              className="space-y-4 md:space-y-6"
            >
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                >
                  Your email
                </label>

                <input
                  type="email"
                  name="email"
                  id="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@company.com"
                  disabled={loading}
                  aria-invalid={Boolean(formError.email)}
                  className={`block w-full rounded-lg border bg-gray-50 p-2.5 text-sm text-gray-900 outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 ${
                    formError.email
                      ? "border-red-500 focus:border-red-500 focus:ring-red-200 dark:border-red-500"
                      : "border-gray-300 focus:border-primary-600 focus:ring-primary-200 dark:border-gray-600 dark:focus:border-blue-500 dark:focus:ring-blue-500/30"
                  }`}
                />

                {formError.email && (
                  <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">
                    {formError.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    id="password"
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    disabled={loading}
                    aria-invalid={Boolean(formError.password)}
                    className={`block w-full rounded-lg border bg-gray-50 p-2.5 pr-11 text-sm text-gray-900 outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 [&::-ms-clear]:hidden [&::-ms-reveal]:hidden ${
                      formError.password
                        ? "border-red-500 focus:border-red-500 focus:ring-red-200 dark:border-red-500"
                        : "border-gray-300 focus:border-primary-600 focus:ring-primary-200 dark:border-gray-600 dark:focus:border-blue-500 dark:focus:ring-blue-500/30"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    disabled={loading}
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex items-center rounded-r-lg px-3 text-gray-500 transition hover:text-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-400 dark:hover:text-gray-200"
                  >
                    {showPassword ? (
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
                        <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
                        <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
                        <path d="m2 2 20 20" />
                      </svg>
                    ) : (
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>

                {formError.password && (
                  <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">
                    {formError.password}
                  </p>
                )}
              </div>

              {/* Error Backend */}
              {submitError && (
                <div
                  role="alert"
                  className="rounded-lg bg-red-50 p-4 text-sm text-red-800 dark:bg-red-950/50 dark:text-red-400"
                >
                  {submitError}
                </div>
              )}

              {/* Remember & Forgot */}
              <div className="flex items-center justify-between">
                <div className="flex items-start">
                  <div className="flex h-5 items-center">
                    <input
                      id="remember"
                      name="remember"
                      type="checkbox"
                      checked={formData.remember}
                      onChange={handleChange}
                      disabled={loading}
                      className="h-4 w-4 rounded border border-gray-300 bg-gray-50 focus:ring-2 focus:ring-primary-300 dark:border-gray-600 dark:bg-gray-700"
                    />
                  </div>

                  <div className="ml-3 text-sm">
                    <label
                      htmlFor="remember"
                      className="text-gray-500 dark:text-gray-300"
                    >
                      Remember me
                    </label>
                  </div>
                </div>

                <Link
                  to="/LupaPassword"
                  className="text-sm font-medium text-primary-600 hover:underline dark:text-primary-500"
                >
                  Forgot password?
                </Link>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-primary-600 px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-4 focus:ring-primary-300 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
              >
                {loading ? "Memproses..." : "Sign in"}
              </button>

              <p className="text-sm font-light text-gray-500 dark:text-gray-400">
                Don’t have an account yet?
                <Link
                  to="/Daftar"
                  className="ml-1 font-medium text-primary-600 hover:underline dark:text-primary-500"
                >
                  Sign up
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Login;
