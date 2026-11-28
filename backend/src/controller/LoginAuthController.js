
const prisma = require("../config/prisma.config");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const AunthLogin = async (req, res) => {
  try {
    const { email, nama, password } = req.body;

    // Validasi input
    if (!password || (!email && !nama)) {
      return res.status(400).json({
        status: "error",
        message: "Email/nama dan password wajib diisi",
      });
    }

    // Cari user berdasarkan email atau nama
    const user = await prisma.pengguna.findFirst({
      where: {
        OR: [
          ...(email ? [{ email: email }] : []),
          ...(nama ? [{ nama: nama }] : []),
        ],
      },
    });

    // Jika user tidak ditemukan
    if (!user) {
      return res.status(404).json({
        status: "error",
        message: "User tidak ditemukan",
      });
    }

    // Validasi password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        status: "error",
        message: "Password salah",
      });
    }

    // Generate JWT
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
        expiresIn: "3d",
      }
    );

    // Response berhasil
    return res.status(200).json({
      status: "success",
      message: "Login berhasil",
      token: jwtToken,
      peran: user.peran,
    });

  } catch (error) {
    console.error("Error Login:", error);

    return res.status(500).json({
      status: "error",
      message: "Terjadi kesalahan pada server",
    });
  }
};

module.exports = { AunthLogin };
