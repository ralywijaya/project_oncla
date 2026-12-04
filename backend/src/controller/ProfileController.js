const prisma = require("../config/prisma.config");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/sendEmail");
const { BUCKET_PUBLIC } = require("../config/Supabase.config");
const {
  uploadFilePublic,
  hapusFileStorage,
} = require("../helpers/StorageHelper");

// ==========================================
// HELPER
// ==========================================

const validasiFormatEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

const escapeHtml = (teks = "") => {
  return String(teks)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

// ==========================================
// 1. AMBIL PROFIL PENGGUNA
// ==========================================

const AmbilProfile = async (req, res) => {
  try {
    const id_pengguna = req.user?.id_pengguna;

    if (!id_pengguna) {
      return res.status(401).json({
        message: "Pengguna tidak teridentifikasi. Silakan login kembali.",
      });
    }

    const pengguna = await prisma.pengguna.findUnique({
      where: { id_pengguna },
      select: {
        id_pengguna: true,
        nama: true,
        email: true,
        alamat: true,
        foto_profil: true,
        umur: true,
        peran: true,
        nomor_telepon: true,
        dibuat_pada: true,
      },
    });

    if (!pengguna) {
      return res.status(404).json({
        message: "Data pengguna tidak ditemukan.",
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil data profil.",
      data: pengguna,
    });
  } catch (error) {
    console.error("Error AmbilProfile:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat mengambil data profil.",
    });
  }
};

// ==========================================
// 2. EDIT PROFIL (NAMA, UMUR, ALAMAT, TELEPON, FOTO)
// ==========================================

const EditProfile = async (req, res) => {
  let urlFotoBaru = null;

  try {
    const id_pengguna = req.user?.id_pengguna;

    if (!id_pengguna) {
      return res.status(401).json({
        message: "Pengguna tidak teridentifikasi. Silakan login kembali.",
      });
    }

    const { nama, umur, alamat, nomor_telepon, foto_profil } = req.body;
    const fileFoto =
      req.file || req.files?.foto_profil?.[0] || req.files?.foto?.[0];

    if (
      nama === undefined &&
      umur === undefined &&
      alamat === undefined &&
      nomor_telepon === undefined &&
      foto_profil === undefined &&
      !fileFoto
    ) {
      return res.status(400).json({
        message: "Tidak ada data yang ingin diperbarui.",
      });
    }

    const penggunaLama = await prisma.pengguna.findUnique({
      where: { id_pengguna },
      select: { foto_profil: true },
    });

    if (!penggunaLama) {
      return res.status(404).json({
        message: "Data pengguna tidak ditemukan.",
      });
    }

    const dataUpdate = {};

    // Validasi nama
    if (nama !== undefined) {
      if (typeof nama !== "string" || !nama.trim()) {
        return res.status(400).json({
          message: "Nama lengkap tidak boleh kosong.",
        });
      }

      if (nama.trim().length > 100) {
        return res.status(400).json({
          message: "Nama lengkap maksimal 100 karakter.",
        });
      }

      dataUpdate.nama = nama.trim();
    }

    // Validasi umur
    if (umur !== undefined) {
      if (umur === null || umur === "") {
        dataUpdate.umur = null;
      } else {
        const angkaUmur = Number(umur);

        if (!Number.isInteger(angkaUmur) || angkaUmur <= 0 || angkaUmur > 120) {
          return res.status(400).json({
            message: "Umur harus berupa angka bulat antara 1 sampai 120.",
          });
        }

        dataUpdate.umur = angkaUmur;
      }
    }

    // Validasi alamat
    if (alamat !== undefined) {
      if (alamat === null || alamat === "") {
        dataUpdate.alamat = null;
      } else if (typeof alamat !== "string") {
        return res.status(400).json({
          message: "Alamat harus berupa teks.",
        });
      } else {
        dataUpdate.alamat = alamat.trim();
      }
    }

    // Validasi nomor telepon
    if (nomor_telepon !== undefined) {
      if (nomor_telepon === null || nomor_telepon === "") {
        dataUpdate.nomor_telepon = null;
      } else {
        const teleponBersih = String(nomor_telepon).trim();

        if (!/^[0-9+\-\s]{8,20}$/.test(teleponBersih)) {
          return res.status(400).json({
            message: "Nomor telepon harus berisi 8 hingga 20 digit angka.",
          });
        }

        dataUpdate.nomor_telepon = teleponBersih;
      }
    }

    // Upload file foto profil baru ke Supabase bucket public jika ada file foto
    if (fileFoto) {
      const hasilUpload = await uploadFilePublic(fileFoto, "avatars");
      urlFotoBaru = hasilUpload.url;
      dataUpdate.foto_profil = urlFotoBaru;
    } else if (foto_profil !== undefined) {
      if (foto_profil === null || foto_profil === "") {
        dataUpdate.foto_profil = null;
      } else {
        if (typeof foto_profil !== "string" || !foto_profil.trim()) {
          return res.status(400).json({
            message: "URL foto profil tidak valid.",
          });
        }

        if (foto_profil.trim().length > 500) {
          return res.status(400).json({
            message: "URL foto profil maksimal 500 karakter.",
          });
        }

        try {
          const url = new URL(foto_profil.trim());
          if (!["http:", "https:"].includes(url.protocol)) {
            throw new Error();
          }
        } catch {
          return res.status(400).json({
            message: "Format URL foto profil tidak valid.",
          });
        }

        dataUpdate.foto_profil = foto_profil.trim();
      }
    }

    const penggunaDiperbarui = await prisma.pengguna.update({
      where: { id_pengguna },
      data: dataUpdate,
      select: {
        id_pengguna: true,
        nama: true,
        email: true,
        alamat: true,
        foto_profil: true,
        umur: true,
        peran: true,
        nomor_telepon: true,
        dibuat_pada: true,
      },
    });

    // Hapus foto lama dari Supabase Storage jika diganti atau dihapus
    if (
      dataUpdate.foto_profil !== undefined &&
      penggunaLama.foto_profil &&
      penggunaLama.foto_profil !== dataUpdate.foto_profil &&
      penggunaLama.foto_profil.includes(BUCKET_PUBLIC)
    ) {
      await hapusFileStorage(BUCKET_PUBLIC, penggunaLama.foto_profil);
    }

    return res.status(200).json({
      status: "success",
      message: "Profil berhasil diperbarui.",
      data: penggunaDiperbarui,
    });
  } catch (error) {
    // Batalkan file baru di Supabase jika update database gagal
    if (urlFotoBaru) {
      await hapusFileStorage(BUCKET_PUBLIC, urlFotoBaru);
    }

    console.error("Error EditProfile:", error);

    return res.status(500).json({
      message: error.message || "Terjadi kesalahan saat memperbarui profil.",
    });
  }
};

// ==========================================
// 3. GANTI EMAIL (VERIFIKASI EMAIL LAMA & PASSWORD)
// ==========================================

const GantiEmail = async (req, res) => {
  try {
    const id_pengguna = req.user?.id_pengguna;

    if (!id_pengguna) {
      return res.status(401).json({
        message: "Pengguna tidak teridentifikasi. Silakan login kembali.",
      });
    }

    const { email_lama, email_baru, password } = req.body;

    if (!email_lama || !email_baru || !password) {
      return res.status(400).json({
        message: "Email saat ini, email baru, dan password wajib diisi.",
      });
    }

    if (!validasiFormatEmail(email_baru.trim())) {
      return res.status(400).json({
        message: "Format email baru tidak valid.",
      });
    }

    if (email_baru.trim().length > 150) {
      return res.status(400).json({
        message: "Email maksimal 150 karakter.",
      });
    }

    const pengguna = await prisma.pengguna.findUnique({
      where: { id_pengguna },
    });

    if (!pengguna) {
      return res.status(404).json({
        message: "Akun tidak ditemukan.",
      });
    }

    if (pengguna.email.toLowerCase() !== email_lama.trim().toLowerCase()) {
      return res.status(400).json({
        message: "Email saat ini tidak sesuai dengan akun Anda.",
      });
    }

    if (pengguna.email.toLowerCase() === email_baru.trim().toLowerCase()) {
      return res.status(400).json({
        message: "Email baru tidak boleh sama dengan email saat ini.",
      });
    }

    if (!pengguna.password) {
      return res.status(400).json({
        message:
          "Akun ini terdaftar menggunakan Google dan belum memiliki password lokal.",
      });
    }

    const passwordCocok = await bcrypt.compare(password, pengguna.password);

    if (!passwordCocok) {
      return res.status(401).json({
        message: "Password yang Anda masukkan salah.",
      });
    }

    const cekEmailTerpakai = await prisma.pengguna.findUnique({
      where: {
        email: email_baru.trim().toLowerCase(),
      },
    });

    if (cekEmailTerpakai) {
      return res.status(409).json({
        message: "Email baru sudah digunakan oleh akun lain.",
      });
    }

    await prisma.pengguna.update({
      where: { id_pengguna },
      data: {
        email: email_baru.trim().toLowerCase(),
      },
    });

    return res.status(200).json({
      status: "success",
      message: "Email berhasil diperbarui. Silakan login kembali.",
    });
  } catch (error) {
    console.error("Error GantiEmail:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Email sudah terdaftar pada akun lain.",
      });
    }

    return res.status(500).json({
      message: "Terjadi kesalahan saat mengganti email.",
    });
  }
};

// ==========================================
// 4. GANTI PASSWORD (VERIFIKASI EMAIL & PASSWORD LAMA)
// ==========================================

const GantiPassword = async (req, res) => {
  try {
    const id_pengguna = req.user?.id_pengguna;

    if (!id_pengguna) {
      return res.status(401).json({
        message: "Pengguna tidak teridentifikasi. Silakan login kembali.",
      });
    }

    const { email, password_lama, password_baru } = req.body;

    if (!email || !password_lama || !password_baru) {
      return res.status(400).json({
        message: "Email, password saat ini, dan password baru wajib diisi.",
      });
    }

    if (typeof password_baru !== "string" || password_baru.length < 6) {
      return res.status(400).json({
        message: "Password baru minimal 6 karakter.",
      });
    }

    const pengguna = await prisma.pengguna.findUnique({
      where: { id_pengguna },
    });

    if (!pengguna) {
      return res.status(404).json({
        message: "Akun tidak ditemukan.",
      });
    }

    if (pengguna.email.toLowerCase() !== email.trim().toLowerCase()) {
      return res.status(400).json({
        message: "Email yang dimasukkan tidak sesuai dengan akun Anda.",
      });
    }

    if (!pengguna.password) {
      return res.status(400).json({
        message:
          "Akun ini login menggunakan Google dan tidak memiliki password lokal.",
      });
    }

    const passwordCocok = await bcrypt.compare(
      password_lama,
      pengguna.password
    );

    if (!passwordCocok) {
      return res.status(401).json({
        message: "Password saat ini salah.",
      });
    }

    const passwordSama = await bcrypt.compare(password_baru, pengguna.password);

    if (passwordSama) {
      return res.status(400).json({
        message: "Password baru tidak boleh sama dengan password lama.",
      });
    }

    const hashPasswordBaru = await bcrypt.hash(password_baru, 10);

    await prisma.pengguna.update({
      where: { id_pengguna },
      data: {
        password: hashPasswordBaru,
      },
    });

    return res.status(200).json({
      status: "success",
      message: "Password berhasil diperbarui. Silakan login kembali.",
    });
  } catch (error) {
    console.error("Error GantiPassword:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat mengganti password.",
    });
  }
};

// ==========================================
// 5. LUPA PASSWORD (KIRIM EMAIL RESET)
// ==========================================

const LupaPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Email wajib diisi.",
      });
    }

    if (!validasiFormatEmail(email.trim())) {
      return res.status(400).json({
        message: "Format email tidak valid.",
      });
    }

    const pengguna = await prisma.pengguna.findUnique({
      where: {
        email: email.trim().toLowerCase(),
      },
    });

    if (!pengguna) {
      return res.status(404).json({
        message: "Email tidak terdaftar dalam sistem.",
      });
    }

    const token = jwt.sign(
      {
        id_pengguna: pengguna.id_pengguna,
        tipe: "reset_password",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "15m",
      }
    );

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const linkReset = `${frontendUrl}/reset-password-konfirmasi?token=${token}`;
    const namaAman = escapeHtml(pengguna.nama);

    await sendEmail({
      to: pengguna.email,
      subject: "Reset Password Akun",
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1f2937;">
          <h2 style="color: #1d4ed8;">Permintaan Reset Password</h2>
          <p>Halo <strong>${namaAman}</strong>,</p>
          <p>Kami menerima permintaan untuk mengatur ulang password akun Anda. Klik tombol di bawah ini untuk membuat password baru (berlaku selama 15 menit):</p>
          <p style="margin: 24px 0;">
            <a href="${linkReset}" style="background-color: #1d4ed8; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 8px; font-weight: bold;">
              Atur Ulang Password
            </a>
          </p>
          <p>Atau salin kode token berikut jika diminta:</p>
          <p style="background-color: #f3f4f6; padding: 10px; border-radius: 6px; word-break: break-all; font-size: 12px;">
            ${token}
          </p>
          <p style="font-size: 12px; color: #6b7280;">Abaikan email ini jika Anda tidak merasa melakukan permintaan reset password.</p>
        </div>
      `,
    });

    return res.status(200).json({
      status: "success",
      message: "Tautan reset password berhasil dikirim. Silakan periksa email Anda.",
    });
  } catch (error) {
    console.error("Error LupaPassword:", error);

    return res.status(500).json({
      message: "Gagal mengirim email reset password. Silakan coba kembali.",
    });
  }
};

// ==========================================
// 6. SIMPAN PASSWORD BARU DARI TOKEN EMAIL
// ==========================================

const ResetPasswordDariToken = async (req, res) => {
  try {
    const { token, password_baru } = req.body;

    if (!token || !password_baru) {
      return res.status(400).json({
        message: "Token dan password baru wajib diisi.",
      });
    }

    if (typeof password_baru !== "string" || password_baru.length < 6) {
      return res.status(400).json({
        message: "Password baru minimal 6 karakter.",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({
        message: "Token tidak valid atau sudah kedaluwarsa. Silakan ajukan ulang.",
      });
    }

    if (decoded.tipe !== "reset_password" || !decoded.id_pengguna) {
      return res.status(401).json({
        message: "Token reset password tidak sah.",
      });
    }

    const hashPasswordBaru = await bcrypt.hash(password_baru, 10);

    await prisma.pengguna.update({
      where: {
        id_pengguna: decoded.id_pengguna,
      },
      data: {
        password: hashPasswordBaru,
      },
    });

    return res.status(200).json({
      status: "success",
      message: "Password berhasil diatur ulang. Silakan login dengan password baru.",
    });
  } catch (error) {
    console.error("Error ResetPasswordDariToken:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat mengatur ulang password.",
    });
  }
};

module.exports = {
  AmbilProfile,
  EditProfile,
  GantiEmail,
  GantiPassword,
  LupaPassword,
  ResetPasswordDariToken,
};