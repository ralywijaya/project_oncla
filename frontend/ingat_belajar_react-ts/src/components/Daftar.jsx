import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PostUser } from "../costomHook/DaftarAkunHook";
import OnclaLogo from "./OnclaLogo";

// ==========================================
// INITIAL FORM
// ==========================================

const initialForm = {
  nama: "",
  email: "",
  peran: "",
  password: "",
};

const ROLE_OPTIONS = ["GURU", "MURID"];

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

function Daftar() {
  const navigate = useNavigate();
  const roleDropdownRef = useRef(null);

  // State Form
  const [formData, setFormData] = useState(initialForm);

  // State UI Input
  const [showPassword, setShowPassword] = useState(false);
  const [isRoleOpen, setIsRoleOpen] = useState(false);

  // State Validasi & Request
  const [formError, setFormError] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);

  // ==========================================
  // TUTUP DROPDOWN ROLE SAAT KLIK LUAR / ESC
  // ==========================================

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        roleDropdownRef.current &&
        !roleDropdownRef.current.contains(event.target)
      ) {
        setIsRoleOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsRoleOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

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
  };

  const handleSelectRole = (peran) => {
    setFormData((prev) => ({
      ...prev,
      peran,
    }));

    setFormError((prev) => ({
      ...prev,
      peran: "",
    }));

    setSubmitError("");
    setIsRoleOpen(false);
  };

  // ==========================================
  // VALIDASI FORM
  // ==========================================

  const validateForm = () => {
    const errors = {};
    const nama = formData.nama.trim();
    const email = formData.email.trim();

    if (!nama) {
      errors.nama = "Nama lengkap wajib diisi.";
    }

    if (!email) {
      errors.email = "Email wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Format email tidak valid.";
    }

    if (!formData.peran) {
      errors.peran = "Role wajib dipilih.";
    }

    if (!formData.password.trim()) {
      errors.password = "Password wajib diisi.";
    } else if (formData.password.length < 8) {
      errors.password = "Password minimal harus 8 karakter.";
    }

    setFormError(errors);

    return Object.keys(errors).length === 0;
  };

  // ==========================================
  // HANDLE DAFTAR
  // ==========================================

  const handleDaftar = async (e) => {
    e.preventDefault();

    setSubmitError("");

    if (!validateForm()) return;

    const payload = {
      nama: formData.nama.trim(),
      email: formData.email.trim(),
      password: formData.password,
      peran: formData.peran,
    };

    try {
      setLoading(true);

      await PostUser(payload);

      navigate("/Login", {
        state: {
          successMessage: "Akun berhasil dibuat. Silakan masuk.",
        },
      });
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
              Create your account
            </h1>

            <form
              onSubmit={handleDaftar}
              noValidate
              className="space-y-4 md:space-y-6"
            >
              {/* Nama */}
              <div>
                <label
                  htmlFor="nama"
                  className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                >
                  Nama Lengkap
                </label>

                <input
                  type="text"
                  name="nama"
                  id="nama"
                  autoComplete="name"
                  value={formData.nama}
                  onChange={handleChange}
                  placeholder="Masukkan nama lengkap"
                  disabled={loading}
                  aria-invalid={Boolean(formError.nama)}
                  className={`block w-full rounded-lg border bg-gray-50 p-2.5 text-sm text-gray-900 outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 ${
                    formError.nama
                      ? "border-red-500 focus:border-red-500 focus:ring-red-200 dark:border-red-500"
                      : "border-gray-300 focus:border-primary-600 focus:ring-primary-200 dark:border-gray-600 dark:focus:border-blue-500 dark:focus:ring-blue-500/30"
                  }`}
                />

                {formError.nama && (
                  <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">
                    {formError.nama}
                  </p>
                )}
              </div>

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

              {/* Role */}
              <div ref={roleDropdownRef}>
                <label
                  htmlFor="role-button"
                  className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                >
                  Pilih Role
                </label>

                <div className="relative">
                  <button
                    id="role-button"
                    type="button"
                    disabled={loading}
                    aria-haspopup="listbox"
                    aria-expanded={isRoleOpen}
                    aria-invalid={Boolean(formError.peran)}
                    onClick={() => setIsRoleOpen((prev) => !prev)}
                    className={`flex w-full items-center justify-between rounded-lg border bg-gray-50 p-2.5 text-left text-sm outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-gray-700 ${
                      formData.peran
                        ? "font-medium text-gray-900 dark:text-white"
                        : "text-gray-400 dark:text-gray-400"
                    } ${
                      formError.peran
                        ? "border-red-500 focus:border-red-500 focus:ring-red-200 dark:border-red-500"
                        : "border-gray-300 focus:border-primary-600 focus:ring-primary-200 dark:border-gray-600 dark:focus:border-blue-500 dark:focus:ring-blue-500/30"
                    }`}
                  >
                    <span>{formData.peran || "Pilih Role"}</span>

                    <svg
                      className={`h-4 w-4 text-gray-500 transition-transform dark:text-gray-400 ${
                        isRoleOpen ? "rotate-180" : ""
                      }`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        d="m19 9-7 7-7-7"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>

                  {isRoleOpen && (
                    <div
                      role="listbox"
                      className="absolute z-10 mt-2 w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-600 dark:bg-gray-700"
                    >
                      {ROLE_OPTIONS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          role="option"
                          aria-selected={formData.peran === item}
                          disabled={loading}
                          onClick={() => handleSelectRole(item)}
                          className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition hover:bg-gray-100 dark:hover:bg-gray-600 ${
                            formData.peran === item
                              ? "bg-primary-50 font-semibold text-primary-700 dark:bg-gray-600 dark:text-white"
                              : "text-gray-700 dark:text-gray-200"
                          }`}
                        >
                          <span>{item}</span>
                          {formData.peran === item && (
                            <span className="text-xs">Dipilih</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {formError.peran && (
                  <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">
                    {formError.peran}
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
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Minimal 8 karakter"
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

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-primary-600 px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-4 focus:ring-primary-300 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
              >
                {loading ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <svg
                      aria-hidden="true"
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
                        d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z"
                      />
                    </svg>
                    Memproses...
                  </span>
                ) : (
                  "Sign up"
                )}
              </button>

              <p className="text-sm font-light text-gray-500 dark:text-gray-400">
                Already have an account?
                <Link
                  to="/Login"
                  className="ml-1 font-medium text-primary-600 hover:underline dark:text-primary-500"
                >
                  Sign in
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Daftar;
