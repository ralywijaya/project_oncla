const prisma = require("../config/prisma.config");
const bcrypt = require("bcrypt");

const getAllPengguna = async (req, res) => {
  try {
    const pengguna = await prisma.pengguna.findMany();

    return res.status(200).json({
      success: true,
      message: "Berhasil mengambil data pengguna",
      data: pengguna,
    });
  } catch (error) {
    console.error("Error mengambil pengguna:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
    });
  }
};

const tambahUser = async (req, res) => {
  try {
    const { email, password, peran, nama } = req.body;

    // Validasi input kosong
    if (!nama || !email || !password || !peran) {
      return res.status(400).json({
        success: false,
        message: "Email, password, dan peran wajib diisi",
      });
    }

    // Validasi input hanya spasi
    if (!email.trim() || !password.trim() || !nama.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email dan password tidak boleh kosong",
      });
    }

    // Validasi format email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Format email tidak valid",
      });
    }

    // Validasi huruf besar
    if (!/[A-Z]/.test(password)) {
      return res.status(400).json({
        success: false,
        message: "Password harus memiliki huruf besar",
      });
    }

    // Validasi angka
    if (!/[0-9]/.test(password)) {
      return res.status(400).json({
        success: false,
        message: "Password harus berisi angka",
      });
    }

    // Validasi role
    if (!["GURU", "MURID"].includes(peran)) {
      return res.status(400).json({
        success: false,
        message: "Role tidak valid",
      });
    }

    // Hash password
    const hash = await bcrypt.hash(password, 10);

    // Simpan pengguna
    const postUser = await prisma.pengguna.create({
      data: {
        nama: nama,
        email: email,
        peran: peran,
        password: hash,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Pendaftaran berhasil",
      data: postUser,
    });
  } catch (error) {
    console.error("Error tambah pengguna:", error);

    // Menangani email yang sudah terdaftar (Prisma)
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Email sudah terdaftar",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
    });
  }
};

module.exports = {
  getAllPengguna,
  tambahUser,
};
