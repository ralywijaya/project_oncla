const prisma = require("../config/prisma.config");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { randomInt } = require("crypto");
const sendEmail = require("../utils/sendEmail");
const { hapusFileCloudinary } = require("./HapusFileCloudinary");

// ==========================================
// KONFIGURASI & PENYIMPANAN SEMENTARA OTP
// ==========================================

const COOLDOWN_KIRIM_OTP_MS = 60 * 1000; // 60 detik jeda kirim ulang OTP
const MAKSIMAL_PERCOBAAN_OTP = 5; // Maksimal 5 kali salah input OTP

// Menyimpan status rate-limit & percobaan salah berdasarkan email
const catatanOtpMap = new Map();

// ==========================================
// HELPER
// ==========================================

const validasiFormatEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

const buatKodeOtp6Digit = () => {
  return randomInt(100000, 1000000).toString();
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
      where: {
        id_pengguna,
      },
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
  try {
    const id_pengguna = req.user?.id_pengguna;

    if (!id_pengguna) {
      return res.status(401).json({
        message: "Pengguna tidak teridentifikasi. Silakan login kembali.",
      });
    }

    const { nama, umur, alamat, nomor_telepon, foto_profil } = req.body;

    if (
      nama === undefined &&
      umur === undefined &&
      alamat === undefined &&
      nomor_telepon === undefined &&
      foto_profil === undefined
    ) {
      return res.status(400).json({
        message: "Tidak ada data yang ingin diperbarui.",
      });
    }

    const dataUpdate = {};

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

    if (foto_profil !== undefined) {
      if (typeof foto_profil !== "string" || !foto_profil.trim()) {
        return res.status(400).json({
          message: "URL foto profil tidak valid.",
        });
      }

      if (foto_profil.trim().length > 255) {
        return res.status(400).json({
          message: "URL foto profil maksimal 255 karakter.",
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

    let fotoProfilLama = null;
    if (dataUpdate.foto_profil !== undefined) {
      const penggunaLama = await prisma.pengguna.findUnique({
        where: { id_pengguna },
        select: { foto_profil: true },
      });

      fotoProfilLama = penggunaLama?.foto_profil || null;
    }

    const penggunaDiperbarui = await prisma.pengguna.update({
      where: {
        id_pengguna,
      },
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

    if (
      fotoProfilLama &&
      dataUpdate.foto_profil !== undefined &&
      fotoProfilLama !== dataUpdate.foto_profil
    ) {
      await hapusFileCloudinary(fotoProfilLama);
    }

    return res.status(200).json({
      status: "success",
      message: "Profil berhasil diperbarui.",
      data: penggunaDiperbarui,
    });
  } catch (error) {
    console.error("Error EditProfile:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat memperbarui profil.",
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
      where: {
        id_pengguna,
      },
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
      where: {
        id_pengguna,
      },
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
      where: {
        id_pengguna,
      },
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
      where: {
        id_pengguna,
      },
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
// 5. LUPA PASSWORD TAHAP 1: KIRIM KODE OTP KE EMAIL GOOGLE
// ==========================================

const LupaPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Email wajib diisi.",
      });
    }

    const emailBersih = email.trim().toLowerCase();

    if (!validasiFormatEmail(emailBersih)) {
      return res.status(400).json({
        message: "Format email tidak valid.",
      });
    }

    // Cek jeda pengiriman ulang OTP agar tidak spam email
    const catatanSebelumnya = catatanOtpMap.get(emailBersih);
    if (catatanSebelumnya) {
      const selisihWaktu = Date.now() - catatanSebelumnya.terkirimPada;
      if (selisihWaktu < COOLDOWN_KIRIM_OTP_MS) {
        const sisaDetik = Math.ceil(
          (COOLDOWN_KIRIM_OTP_MS - selisihWaktu) / 1000
        );
        return res.status(429).json({
          message: `Tunggu ${sisaDetik} detik sebelum meminta kode OTP baru.`,
        });
      }
    }

    const pengguna = await prisma.pengguna.findUnique({
      where: {
        email: emailBersih,
      },
    });

    if (!pengguna) {
      return res.status(404).json({
        message: "Email tidak terdaftar dalam sistem.",
      });
    }

    if (!pengguna.password) {
      return res.status(400).json({
        message:
          "Akun ini terdaftar menggunakan Google Login dan tidak menggunakan password.",
      });
    }

    // Buat 6 digit kode OTP & hash untuk disimpan aman di dalam JWT
    const kodeOtp = buatKodeOtp6Digit();
    const otpHash = await bcrypt.hash(kodeOtp, 10);

    const otpToken = jwt.sign(
      {
        id_pengguna: pengguna.id_pengguna,
        email: pengguna.email,
        otp_hash: otpHash,
        tipe: "otp_reset_password",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "5m",
      }
    );

    // Kirim kode OTP ke email melalui Google SMTP
    await sendEmail({
      to: pengguna.email,
      subject: "Kode OTP Reset Password Akun",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px; color: #1f2937;">
          <h2 style="color: #1d4ed8; margin-top: 0;">Kode Verifikasi Reset Password</h2>
          <p>Halo <strong>${pengguna.nama}</strong>,</p>
          <p>Gunakan kode OTP berikut untuk mengatur ulang password akun Anda. Kode ini berlaku selama <strong>5 menit</strong>:</p>
          <div style="margin: 24px 0; text-align: center;">
            <span style="display: inline-block; background-color: #eff6ff; color: #1d4ed8; border: 1px dashed #93c5fd; font-size: 32px; font-weight: bold; letter-spacing: 8px; padding: 14px 24px; border-radius: 10px;">
              ${kodeOtp}
            </span>
          </div>
          <p style="font-size: 13px; color: #4b5563;">Jangan bagikan kode OTP ini kepada siapa pun, termasuk pihak yang mengaku sebagai admin.</p>
          <p style="font-size: 12px; color: #9ca3af; margin-bottom: 0;">Abaikan email ini jika Anda tidak merasa meminta reset password.</p>
        </div>
      `,
    });

    // Reset hitungan salah & catat waktu kirim OTP
    catatanOtpMap.set(emailBersih, {
      terkirimPada: Date.now(),
      jumlahSalah: 0,
      aktif: true,
    });

    return res.status(200).json({
      status: "success",
      message: "Kode OTP 6 digit telah dikirim ke email Anda.",
      otp_token: otpToken,
    });
  } catch (error) {
    console.error("Error LupaPassword:", error);

    return res.status(500).json({
      message: "Gagal mengirim kode OTP ke email. Silakan coba kembali.",
    });
  }
};

// ==========================================
// 6. LUPA PASSWORD TAHAP 2: VERIFIKASI KODE OTP
// ==========================================

const VerifikasiOtpPassword = async (req, res) => {
  try {
    const { otp_token, kode_otp } = req.body;

    if (!otp_token || !kode_otp) {
      return res.status(400).json({
        message: "Token OTP dan kode OTP wajib diisi.",
      });
    }

    const otpBersih = String(kode_otp).trim();

    if (!/^\d{6}$/.test(otpBersih)) {
      return res.status(400).json({
        message: "Kode OTP harus terdiri dari 6 digit angka.",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(otp_token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({
        message:
          "Kode OTP sudah kedaluwarsa atau tidak valid. Silakan minta kode baru.",
      });
    }

    if (
      decoded.tipe !== "otp_reset_password" ||
      !decoded.id_pengguna ||
      !decoded.email ||
      !decoded.otp_hash
    ) {
      return res.status(401).json({
        message: "Token verifikasi OTP tidak sah.",
      });
    }

    const emailBersih = decoded.email.toLowerCase();
    const catatan = catatanOtpMap.get(emailBersih);

    if (catatan && !catatan.aktif) {
      return res.status(429).json({
        message:
          "Kode OTP sudah tidak berlaku karena terlalu banyak percobaan salah. Silakan kirim ulang kode OTP.",
      });
    }

    // Bandingkan input OTP dengan hash di dalam token
    const otpCocok = await bcrypt.compare(otpBersih, decoded.otp_hash);

    if (!otpCocok) {
      const jumlahSalahBaru = (catatan?.jumlahSalah || 0) + 1;
      const masihAktif = jumlahSalahBaru < MAKSIMAL_PERCOBAAN_OTP;

      catatanOtpMap.set(emailBersih, {
        terkirimPada: catatan?.terkirimPada || Date.now(),
        jumlahSalah: jumlahSalahBaru,
        aktif: masihAktif,
      });

      if (!masihAktif) {
        return res.status(429).json({
          message:
            "Terlalu banyak percobaan salah (5x). Silakan minta kode OTP baru.",
        });
      }

      const sisaPercobaan = MAKSIMAL_PERCOBAAN_OTP - jumlahSalahBaru;

      return res.status(400).json({
        message: `Kode OTP salah. Sisa percobaan: ${sisaPercobaan} kali.`,
      });
    }

    // Hapus catatan rate-limit karena OTP sudah terverifikasi
    catatanOtpMap.delete(emailBersih);

    // Terbitkan reset_token untuk tahap akhir ubah password
    const resetToken = jwt.sign(
      {
        id_pengguna: decoded.id_pengguna,
        tipe: "verified_reset_password",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "10m",
      }
    );

    return res.status(200).json({
      status: "success",
      message: "Kode OTP berhasil diverifikasi. Silakan buat password baru.",
      reset_token: resetToken,
    });
  } catch (error) {
    console.error("Error VerifikasiOtpPassword:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat memverifikasi kode OTP.",
    });
  }
};

// ==========================================
// 7. LUPA PASSWORD TAHAP 3: SIMPAN PASSWORD BARU
// ==========================================

const ResetPasswordBaru = async (req, res) => {
  try {
    const { reset_token, password_baru, konfirmasi_password } = req.body;

    if (!reset_token || !password_baru) {
      return res.status(400).json({
        message: "Token reset dan password baru wajib diisi.",
      });
    }

    if (typeof password_baru !== "string" || password_baru.length < 6) {
      return res.status(400).json({
        message: "Password baru minimal 6 karakter.",
      });
    }

    if (
      konfirmasi_password !== undefined &&
      password_baru !== konfirmasi_password
    ) {
      return res.status(400).json({
        message: "Konfirmasi password tidak cocok dengan password baru.",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(reset_token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({
        message:
          "Sesi reset password telah kedaluwarsa. Silakan ulangi proses lupa password.",
      });
    }

    if (decoded.tipe !== "verified_reset_password" || !decoded.id_pengguna) {
      return res.status(401).json({
        message: "Token reset password tidak sah.",
      });
    }

    const pengguna = await prisma.pengguna.findUnique({
      where: {
        id_pengguna: decoded.id_pengguna,
      },
      select: {
        id_pengguna: true,
        password: true,
      },
    });

    if (!pengguna) {
      return res.status(404).json({
        message: "Akun pengguna tidak ditemukan.",
      });
    }

    if (pengguna.password) {
      const samaPasswordLama = await bcrypt.compare(
        password_baru,
        pengguna.password
      );

      if (samaPasswordLama) {
        return res.status(400).json({
          message: "Password baru tidak boleh sama dengan password sebelumnya.",
        });
      }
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
      message:
        "Password berhasil diatur ulang. Silakan login dengan password baru.",
    });
  } catch (error) {
    console.error("Error ResetPasswordBaru:", error);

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
  VerifikasiOtpPassword,
  ResetPasswordBaru,
};
