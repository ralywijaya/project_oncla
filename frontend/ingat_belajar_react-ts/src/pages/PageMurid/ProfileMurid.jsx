import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  useAmbilProfile,
  useEditProfile,
} from "../../costomHook/Profile";

import { uploadFileCloudinary } from "../../config/Cloudinary.Config";

// ==========================================
// HELPER TOKEN LOCALSTORAGE & ERROR
// ==========================================

const bacaTokenLocalStorage = () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) return {};

    const payloadBase64 = token.split(".")[1];
    if (!payloadBase64) return {};

    const payloadJson = atob(
      payloadBase64.replace(/-/g, "+").replace(/_/g, "/")
    );
    return JSON.parse(payloadJson);
  } catch {
    return {};
  }
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Terjadi kesalahan. Silakan coba kembali."
  );
};

// ==========================================
// KOMPONEN UTAMA
// ==========================================

function ProfileGuru() {
  const navigate = useNavigate();
  const dataToken = bacaTokenLocalStorage();

  // State data form edit inline
  const [formData, setFormData] = useState({
    nama: dataToken.nama || "",
    umur: "",
    alamat: "",
    nomor_telepon: "",
  });

  const [activeEdit, setActiveEdit] = useState(null);
  const [error, setError] = useState({});
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanError, setPesanError] = useState("");
  const [uploadingFoto, setUploadingFoto] = useState(false);
  const [showLogout, setShowLogout] = useState(false);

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

  // Gabungan data dari database dengan fallback token localStorage
  const profile = {
    nama: dataDb.nama ?? dataToken.nama ?? "-",
    email: dataDb.email ?? dataToken.email ?? "-",
    peran: dataDb.peran ?? dataToken.peran ?? dataToken.role ?? "GURU",
    umur: dataDb.umur !== null && dataDb.umur !== undefined ? String(dataDb.umur) : "",
    alamat: dataDb.alamat || "",
    nomor_telepon: dataDb.nomor_telepon || "",
    foto_profil:
      dataDb.foto_profil ||
      "https://flowbite.com/docs/images/people/profile-picture-5.jpg",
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

  // Logout hapus token dari localStorage
  const handleLogout = () => {
    localStorage.removeItem("token");
    setShowLogout(false);
    navigate("/login");
  };

  const fields = [
    {
      key: "nama",
      label: "Nama Lengkap",
      icon: "👤",
      placeholder: "Masukkan nama lengkap",
      required: true,
    },
    {
      key: "umur",
      label: "Umur",
      icon: "🎂",
      placeholder: "Masukkan umur (contoh: 25)",
    },
    {
      key: "alamat",
      label: "Alamat",
      icon: "📍",
      placeholder: "Masukkan alamat lengkap",
    },
    {
      key: "nomor_telepon",
      label: "Nomor Telepon",
      icon: "📞",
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

        {/* Foto Profil & Info Token (Nama, Email, Peran) */}
        <div className="mb-6 rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
          <div className="flex flex-col items-center">
            <img
              src={profile.foto_profil}
              alt="Foto profil"
              className="h-28 w-28 rounded-full border-4 border-blue-100 object-cover"
            />

            <span className="mt-3 rounded-full bg-blue-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-wide text-blue-800">
              {profile.peran}
            </span>

            <h2 className="mt-3 text-lg font-semibold text-gray-900">
              {isLoading && !dataToken.nama ? "Memuat..." : profile.nama}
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
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-lg">
                        {field.icon}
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
            onClick={() => setShowLogout(true)}
            className="mt-4 w-full rounded-lg border border-red-600 px-5 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-600 hover:text-white sm:w-auto"
          >
            Keluar Akun
          </button>
        </div>
      </div>

      {/* Modal Konfirmasi Logout */}
      {showLogout && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={() => setShowLogout(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <span className="text-2xl font-bold text-red-600">!</span>
            </div>

            <h3 className="text-lg font-bold text-gray-900">
              Keluar dari Akun?
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Apakah kamu yakin ingin keluar dari akun? Kamu harus login kembali
              untuk mengakses akun.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowLogout(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfileMurid;