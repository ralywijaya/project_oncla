
import { useState } from "react";
import { PostUser } from "../costomHook/DaftarAkunHook";
import { useNavigate } from "react-router-dom";

function Daftar() {
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Menghapus error ketika input berubah
  const handleChange = (setter) => (e) => {
    setter(e.target.value);
    setError("");
  };

  // Mengirim data pendaftaran
  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    // Validasi frontend
    if (!nama.trim() || !email.trim() || !password.trim() || !role) {
      setError("Nama, email, password, dan role wajib diisi");
      return;
    }

    if (password.length < 8) {
      setError("Password minimal harus 8 karakter");
      return;
    }

    const DataRegister = {
      nama: nama.trim(),
      email: email.trim(),
      password,
      peran: role,
    };

    try {
      setLoading(true);

      const response = await PostUser(DataRegister);

      console.log("Pendaftaran berhasil:", response);

      alert("Akun berhasil dibuat!");

      navigate("/Login");

    } catch (err) {
      console.error("Error pendaftaran:", err);

      console.log("Status:", err.response?.status);
      console.log("Response:", err.response?.data);

      const pesanError = err.response?.data?.message;

      setError(
        pesanError ||
        "Terjadi kesalahan pada server. Silakan coba lagi."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-gray-50 dark:bg-gray-900">
      <div className="flex flex-col items-center justify-center px-6 py-8 mx-auto md:h-screen lg:py-0">

        {/* Logo */}
        <a
          href="#"
          className="flex items-center mb-6 text-2xl font-semibold text-gray-900 dark:text-white"
        >
          <img
            className="w-8 h-8 mr-2"
            src="https://flowbite.s3.amazonaws.com/blocks/marketing-ui/logo.svg"
            alt="logo"
          />
          Flowbite
        </a>

        <div className="w-full bg-white rounded-lg shadow dark:border md:mt-0 sm:max-w-md xl:p-0 dark:bg-gray-800 dark:border-gray-700">

          <div className="p-6 space-y-4 md:space-y-6 sm:p-8">

            <h1 className="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white">
              Create your account
            </h1>

            <form
              onSubmit={handleLogin}
              className="space-y-4 md:space-y-6"
            >

              {/* Nama */}
              <div>
                <label
                  htmlFor="nama"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Nama Lengkap
                </label>

                <input
                  type="text"
                  name="nama"
                  id="nama"
                  value={nama}
                  onChange={handleChange(setNama)}
                  placeholder="Masukkan nama lengkap"
                  disabled={loading}
                  autoComplete="name"
                  className="bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Your email
                </label>

                <input
                  type="email"
                  name="email"
                  id="email"
                  value={email}
                  onChange={handleChange(setEmail)}
                  placeholder="name@company.com"
                  disabled={loading}
                  autoComplete="email"
                  className="bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                />
              </div>

              {/* Role */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                  Pilih Role
                </label>

                <div className="relative">

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => setIsOpen(!isOpen)}
                    className="inline-flex items-center justify-center text-white bg-blue-600 hover:bg-blue-700 rounded-lg text-sm px-4 py-2.5 disabled:opacity-50"
                  >
                    {role || "Pilih Role"}

                    <svg
                      className="w-4 h-4 ms-2"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                    >
                      <path
                        d="m19 9-7 7-7-7"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>

                  {isOpen && (
                    <div className="absolute z-10 mt-2 w-44 bg-white border border-gray-200 rounded-lg shadow-lg">

                      {["GURU", "MURID"].map((item) => (
                        <label
                          key={item}
                          className="flex items-center px-4 py-3 cursor-pointer hover:bg-gray-100"
                        >
                          <input
                            type="radio"
                            name="role"
                            value={item}
                            checked={role === item}
                            onChange={(e) => {
                              setRole(e.target.value);
                              setIsOpen(false);
                              setError("");
                            }}
                            disabled={loading}
                            className="w-4 h-4 text-blue-600"
                          />

                          <span className="ml-2 text-sm text-gray-700">
                            {item}
                          </span>
                        </label>
                      ))}

                    </div>
                  )}
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Password
                </label>

                <input
                  type="password"
                  name="password"
                  id="password"
                  value={password}
                  onChange={handleChange(setPassword)}
                  placeholder="Minimal 8 karakter"
                  disabled={loading}
                  autoComplete="new-password"
                  className="bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                />
              </div>

              {/* Error */}
              {error && (
                <div
                  className="p-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400"
                  role="alert"
                >
                  {error}
                </div>
              )}

              {/* Remember me */}
              <div className="flex items-center justify-between">

                <div className="flex items-center">
                  <input
                    id="remember"
                    type="checkbox"
                    className="w-4 h-4 border border-gray-300 rounded bg-gray-50"
                  />

                  <label
                    htmlFor="remember"
                    className="ml-3 text-sm text-gray-500 dark:text-gray-300"
                  >
                    Remember me
                  </label>
                </div>

                <a
                  href="#"
                  className="text-sm font-medium text-primary-600 hover:underline"
                >
                  Forgot password?
                </a>

              </div>

              {/* Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full text-white bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center">

                    <svg
                      aria-hidden="true"
                      className="w-5 h-5 mr-2 animate-spin text-white fill-blue-600"
                      viewBox="0 0 100 101"
                      fill="none"
                    >
                      <path
                        d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082Z"
                        fill="currentColor"
                      />
                    </svg>

                    Loading...
                  </span>
                ) : (
                  "Sign up"
                )}
              </button>

              <p className="text-sm font-light text-gray-500 dark:text-gray-400">
                Already have an account?

                <a
                  href="/Login"
                  className="ml-1 font-medium text-primary-600 hover:underline"
                >
                  Sign in
                </a>
              </p>

            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Daftar;
