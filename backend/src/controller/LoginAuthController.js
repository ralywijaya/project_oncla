const prisma = require("../config/prisma.config");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const AunthLogin = async (req, res) => {
  try {
    // 1. Ambil dan rapikan input dari req.body
    const { email, nama, password } = req.body;

    if (!password || (!email?.trim() && !nama?.trim())) {
      return res.status(400).json({
        status: "error",
        message: "Email/nama dan password wajib diisi.",
      });
    }

    // 2. Cari user (gunakan mode insensitive untuk email di PostgreSQL)
    const user = await prisma.pengguna.findFirst({
      where: {
        OR: [
          ...(email?.trim()
            ? [{ email: { equals: email.trim(), mode: "insensitive" } }]
            : []),
          ...(nama?.trim() ? [{ nama: nama.trim() }] : []),
        ],
      },
    });

    if (!user) {
      return res.status(404).json({
        status: "error",
        message: "User tidak ditemukan.",
      });
    }

    // 3. Pastikan akun memiliki password (bukan akun khusus login Google)
    if (!user.password) {
      return res.status(400).json({
        status: "error",
        message: "Akun ini terdaftar menggunakan Google. Silakan login dengan Google.",
      });
    }

    // 4. Validasi password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        status: "error",
        message: "Password salah.",
      });
    }

    // 5. Generate JWT
    const jwtToken = jwt.sign(
      {
        id_pengguna: user.id_pengguna,
        email: user.email,
        nama: user.nama,
        foto_profil: user.foto_profil,
        peran: user.peran,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    // 6. Simpan token ke httpOnly Cookie
    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("accessToken", jwtToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      path: "/",
      maxAge: 24 * 60 * 60 * 1000, // 1 hari
    });

    // 7. Kirim respons berhasil
    return res.status(200).json({
      status: "success",
      message: "Login berhasil.",
      peran: user.peran,
    });
  } catch (error) {
    console.error("Error Login:", error);

    return res.status(500).json({
      status: "error",
      message: "Terjadi kesalahan pada server.",
    });
  }
};

module.exports = { AunthLogin };