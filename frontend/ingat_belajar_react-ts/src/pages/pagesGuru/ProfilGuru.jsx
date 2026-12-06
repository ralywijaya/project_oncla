import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FiUser,
  FiCalendar,
  FiMapPin,
  FiPhone,
  FiLogOut,
} from "react-icons/fi";

import api from "../../api";
import {
  useAmbilProfile,
  useEditProfile,
} from "../../costomHook/Profile";

import { uploadFileCloudinary } from "../../config/Cloudinary.Config";

// ==========================================
// HELPER ERROR & INISIAL
// ==========================================

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Terjadi kesalahan. Silakan coba kembali."
  );
};

const dapatkanInisial = (nama) => {
  if (!nama || nama === "-") return "?";

  const partNama = nama.trim().split(/\s+/);
  return partNama[0][0].toUpperCase();
};

// ==========================================
// KOMPONEN UTAMA
// ==========================================

function ProfileGuru() {
  // State data form edit inline
  const [formData, setFormData] = useState({
    nama: "",
    umur: "",
    alamat: "",
    nomor_telepon: "",
  });

  const [activeEdit, setActiveEdit] = useState(null);
  const [error, setError] = useState({});
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanError, setPesanError] = useState("");
  const [uploadingFoto, setUploadingFoto] = useState(false);

  // State modal & proses logout
  const [showLogout, setShowLogout] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // React Query
  const {
    data: responseProfile,
    isLoading,
    isError,
    error: kesalahanProfile,
    refetch,
  } = useAmbilProfile();

  const editProfileMutation = useEditProfile();

  const dataDb = responseProfile?.data || {};

  // Data profil dari database
  const profile = {
    nama: dataDb.nama ?? "-",
    email: dataDb.email ?? "-",
    peran: dataDb.peran ?? "-",
    umur:
      dataDb.umur !== null && dataDb.umur !== undefined
        ? String(dataDb.umur)
        : "",
    alamat: dataDb.alamat || "",
    nomor_telepon: dataDb.nomor_telepon || "",
    foto_profil: dataDb.foto_profil || null,
  };

  useEffect(() => {
    if (responseProfile?.data) {
      setFormData({
        nama: responseProfile.data.nama || "",
        umur:
          responseProfile.data.umur !== null &&
          responseProfile.data.umur !== undefined
            ? String(responseProfile.data.umur)
            : "",
        alamat: responseProfile.data.alamat || "",
        nomor_telepon: responseProfile.data.nomor_telepon || "",
      });
    }
  }, [responseProfile]);

  // Mengatur input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Membuka card edit
  const handleEdit = (key) => {
    setFormData({
      nama: profile.nama === "-" ? "" : profile.nama,
      umur: profile.umur,
      alamat: profile.alamat,
      nomor_telepon: profile.nomor_telepon,
    });
    setError({});
    setPesanSukses("");
    setPesanError("");
    setActiveEdit(key);
  };

  // Validasi dan simpan field yang sedang diedit
  const handleSave = async (key) => {
    if (editProfileMutation.isPending) return;

    const newError = {};

    if (key === "nama" && !formData.nama.trim()) {
      newError.nama = "Nama lengkap tidak boleh kosong.";
    }

    if (key === "umur" && formData.umur !== "") {
      const angka = Number(formData.umur);
      if (!Number.isInteger(angka) || angka <= 0 || angka > 120) {
        newError.umur = "Umur harus berupa angka antara 1 sampai 120.";
      }
    }

    if (key === "nomor_telepon" && formData.nomor_telepon.trim() !== "") {
      if (!/^[0-9+\-\s]{8,20}$/.test(formData.nomor_telepon.trim())) {
        newError.nomor_telepon = "Nomor telepon harus 8 hingga 20 digit angka.";
      }
    }

    if (Object.keys(newError).length > 0) {
      setError(newError);
      return;
    }

    setPesanError("");
    setPesanSukses("");

    try {
      await editProfileMutation.mutateAsync({
        [key]: formData[key],
      });

      setActiveEdit(null);
      setPesanSukses("Perubahan profil berhasil disimpan.");
    } catch (err) {
      setError({
        [key]: getErrorMessage(err),
      });
    }
  };

  // Membatalkan edit
  const handleCancel = () => {
    setError({});
    setActiveEdit(null);
  };

  // Upload foto ke Cloudinary lalu simpan URL ke database
  const handleEditFoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formatValid = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (!formatValid.includes(file.type)) {
      setPesanError("Format foto harus berupa JPG, PNG, atau WEBP.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPesanError("Ukuran foto maksimal 5 MB.");
      e.target.value = "";
      return;
    }

    setUploadingFoto(true);
    setPesanError("");
    setPesanSukses("");

    try {
      const hasil = await uploadFileCloudinary(file);
      const metadata = hasil?.data || hasil;
      const urlFoto = metadata?.secure_url || metadata?.url;

      if (!urlFoto) {
        throw new Error("Gagal mendapatkan URL foto dari Cloudinary.");
      }

      await editProfileMutation.mutateAsync({
        foto_profil: urlFoto,
      });

      setPesanSukses("Foto profil berhasil diperbarui.");
    } catch (err) {
      setPesanError(getErrorMessage(err));
    } finally {
      setUploadingFoto(false);
      e.target.value = "";
    }
  };

  // Buka & tutup modal konfirmasi logout
  const handleOpenLogoutModal = () => {
    setLogoutError("");
    setShowLogout(true);
  };

  const handleCloseLogoutModal = () => {
    if (isLoggingOut) return;
    setLogoutError("");
    setShowLogout(false);
  };

  // Proses logout hapus cookie sesi & arahkan ke halaman Login
  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setLogoutError("");

    try {
      await api.post("/Logout/HapusCookieLogout");
      localStorage.removeItem("token");

      // Arahkan pengguna ke halaman login
      window.location.href = "/Login";
    } catch (err) {
      console.error("Gagal logout:", err);
      setLogoutError(getErrorMessage(err));
      setIsLoggingOut(false);
    }
  };

  const fields = [
    {
      key: "nama",
      label: "Nama Lengkap",
      icon: FiUser,
      placeholder: "Masukkan nama lengkap",
      required: true,
    },
    {
      key: "umur",
      label: "Umur",
      icon: FiCalendar,
      placeholder: "Masukkan umur (contoh: 25)",
    },
    {
      key: "alamat",
      label: "Alamat",
      icon: FiMapPin,
      placeholder: "Masukkan alamat lengkap",
    },
    {
      key: "nomor_telepon",
      label: "Nomor Telepon",
      icon: FiPhone,
      placeholder: "Masukkan nomor telepon",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Pengaturan Profil
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Kelola informasi pribadi dan keamanan akun kamu.
          </p>
        </div>

        {/* Notifikasi Sukses / Error */}
        {pesanSukses && (
          <div className="mb-6 flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
            <span>{pesanSukses}</span>
            <button
              type="button"
              onClick={() => setPesanSukses("")}
              className="font-semibold text-blue-700 hover:underline"
            >
              Tutup
            </button>
          </div>
        )}

        {pesanError && (
          <div className="mb-6 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{pesanError}</span>
            <button
              type="button"
              onClick={() => setPesanError("")}
              className="font-semibold text-red-800 hover:underline"
            >
              Tutup
            </button>
          </div>
        )}

        {isError && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{getErrorMessage(kesalahanProfile)}</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-2 font-semibold text-blue-700 underline"
            >
              Muat ulang data profil
            </button>
          </div>
        )}

        {/* Foto Profil & Info Pengguna */}
        <div className="mb-6 rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
          <div className="flex flex-col items-center">
            {profile.foto_profil ? (
              <img
                src={profile.foto_profil}
                alt="Foto profil"
                className="h-28 w-28 rounded-full border-4 border-blue-100 object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-blue-100 bg-blue-600 text-3xl font-extrabold uppercase tracking-wide text-white shadow-sm">
                {dapatkanInisial(profile.nama)}
              </div>
            )}

            <span className="mt-3 rounded-full bg-blue-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-wide text-blue-800">
              {profile.peran}
            </span>

            <h2 className="mt-3 text-lg font-semibold text-gray-900">
              {isLoading ? "Memuat..." : profile.nama}
            </h2>

            <p className="text-sm text-gray-500">{profile.email}</p>

            <label
              className={`mt-4 cursor-pointer rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 ${
                uploadingFoto ? "cursor-not-allowed opacity-60" : ""
              }`}
            >
              {uploadingFoto ? "Mengunggah Foto..." : "Edit Foto"}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={uploadingFoto}
                onChange={handleEditFoto}
              />
            </label>
          </div>
        </div>

        {/* Informasi Pribadi (Nama, Umur, Alamat, Nomor Telepon) */}
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-gray-900">
              Informasi Pribadi
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Klik informasi di bawah untuk melakukan perubahan secara langsung.
            </p>
          </div>

          <div className="space-y-4">
            {fields.map((field) => (
              <div
                key={field.key}
                className="rounded-lg border border-gray-200 p-4 transition hover:border-blue-300"
              >
                {activeEdit !== field.key ? (
                  <button
                    type="button"
                    onClick={() => handleEdit(field.key)}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-lg text-blue-600">
                        <field.icon aria-hidden="true" className="h-5 w-5" />
                      </div>

                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          {field.label}
                        </p>

                        <p className="mt-1 font-semibold text-gray-900">
                          {profile[field.key] || "Belum diisi"}
                        </p>
                      </div>
                    </div>

                    <span className="text-sm font-medium text-blue-600">
                      Edit
                    </span>
                  </button>
                ) : (
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-900">
                      {field.label}
                      {field.required && (
                        <span className="text-red-500"> *</span>
                      )}
                    </label>

                    <input
                      type={field.key === "umur" ? "number" : "text"}
                      name={field.key}
                      value={formData[field.key]}
                      onChange={handleChange}
                      disabled={editProfileMutation.isPending}
                      placeholder={field.placeholder}
                      className={`block w-full rounded-lg border bg-gray-50 p-3 text-sm text-gray-900 outline-none focus:ring-2 ${
                        error[field.key]
                          ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                          : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                      }`}
                    />

                    {error[field.key] && (
                      <p className="mt-2 text-sm text-red-600">
                        {error[field.key]}
                      </p>
                    )}

                    <div className="mt-4 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={handleCancel}
                        disabled={editProfileMutation.isPending}
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                      >
                        Batal
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSave(field.key)}
                        disabled={editProfileMutation.isPending}
                        className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                      >
                        {editProfileMutation.isPending
                          ? "Menyimpan..."
                          : "Simpan"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Keamanan Akun (Navigasi ke Halaman Ganti Email, Ganti Password, Lupa Password) */}
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">
            Keamanan Akun
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Perubahan email atau password memerlukan verifikasi ulang dan login kembali.
          </p>

          <div className="mt-4 divide-y divide-gray-100 rounded-lg border border-blue-100 bg-blue-50/40">
            <div className="flex items-center justify-between p-4">
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Alamat Email
                </p>
                <p className="text-xs text-gray-500">{profile.email}</p>
              </div>

              <Link
                to="/GantiEmail"
                className="rounded-lg border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                Ganti Email →
              </Link>
            </div>

            <div className="flex items-center justify-between p-4">
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Kata Sandi / Password
                </p>
                <p className="text-xs text-gray-500">
                  Perbarui password atau pulihkan jika lupa
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  to="/GantiPassword"
                  className="rounded-lg border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50"
                >
                  Ganti Password →
                </Link>

                <Link
                  to="/LupaPassword"
                  className="rounded-lg px-3 py-2 text-xs font-medium text-blue-600 hover:underline"
                >
                  Lupa Password?
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Tombol Logout */}
        <div className="rounded-xl border border-red-100 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900">Keluar dari Akun</h2>
          <p className="mt-1 text-sm text-gray-500">
            Kamu perlu login kembali untuk mengakses akun.
          </p>

          <button
            type="button"
            onClick={handleOpenLogoutModal}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-600 px-5 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-600 hover:text-white sm:w-auto"
          >
            <FiLogOut className="h-4 w-4" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </div>

      {/* Modal Konfirmasi Logout */}
      {showLogout && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={handleCloseLogoutModal}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <FiLogOut className="h-6 w-6" />
            </div>

            <h3 className="text-lg font-bold text-gray-900">
              Keluar dari Akun?
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Apakah kamu yakin ingin keluar dari akun? Kamu harus login kembali
              untuk mengakses akun.
            </p>

            {/* Error Validasi Logout */}
            {logoutError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
              >
                {logoutError}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCloseLogoutModal}
                disabled={isLoggingOut}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoggingOut ? "Memproses..." : "Ya, Keluar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfileGuru;