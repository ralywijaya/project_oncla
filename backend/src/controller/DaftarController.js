const prisma = require("../config/prisma.config");
const bcrypt = require("bcrypt");

// ==========================================
// 1. AMBIL SEMUA PENGGUNA
// ==========================================
const getAllPengguna = async (req, res) => {
  try {
    const pengguna = await prisma.pengguna.findMany({
      select: {
        id_pengguna: true,
        nama: true,
        email: true,
        foto_profil: true,
        peran: true,
        umur: true,
        nomor_telepon: true,
        alamat: true,
        dibuat_pada: true,
      },
    });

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

// ==========================================
// 2. TAMBAH USER / REGISTER
// ==========================================
const tambahUser = async (req, res) => {
  try {
    const { email, password, peran, nama } = req.body;

    // 1. Validasi input kosong
    if (!nama || !email || !password || !peran) {
      return res.status(400).json({
        success: false,
        message: "Nama, email, password, dan peran wajib diisi",
      });
    }

    // 2. Validasi input hanya spasi
    if (!email.trim() || !password.trim() || !nama.trim()) {
      return res.status(400).json({
        success: false,
        message: "Nama, email, dan password tidak boleh kosong",
      });
    }

    // 3. Validasi format email & rapikan ke huruf kecil
    const emailBersih = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailBersih)) {
      return res.status(400).json({
        success: false,
        message: "Format email tidak valid",
      });
    }

    // 4. Validasi huruf besar pada password
    if (!/[A-Z]/.test(password)) {
      return res.status(400).json({
        success: false,
        message: "Password harus memiliki huruf besar",
      });
    }

    // 5. Validasi angka pada password
    if (!/[0-9]/.test(password)) {
      return res.status(400).json({
        success: false,
        message: "Password harus berisi angka",
      });
    }

    // 6. Validasi role
    if (!["GURU", "MURID"].includes(peran)) {
      return res.status(400).json({
        success: false,
        message: "Role tidak valid",
      });
    }

    // 7. Hash password
    const hash = await bcrypt.hash(password, 10);

    // 8. Simpan pengguna ke Supabase PostgreSQL (tanpa mengembalikan password)
    const postUser = await prisma.pengguna.create({
      data: {
        nama: nama.trim(),
        email: emailBersih,
        peran: peran,
        password: hash,
      },
      select: {
        id_pengguna: true,
        nama: true,
        email: true,
        peran: true,
        dibuat_pada: true,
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