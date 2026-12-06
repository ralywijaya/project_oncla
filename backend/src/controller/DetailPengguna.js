const prisma = require("../config/prisma.config");

// ==========================================
// AMBIL DETAIL DATA PENGGUNA (TANPA PASSWORD)
// ==========================================

const AmbilDetailPengguna = async (req, res) => {
  try {
    // 1. Validasi sesi pengguna dari middleware JWT
    const idPenggunaLogin = req.user?.id_pengguna;

    if (!idPenggunaLogin) {
      return res.status(401).json({
        status: "error",
        message: "Pengguna tidak teridentifikasi. Silakan login kembali.",
      });
    }

    // 2. Ambil dan validasi id_pengguna dari params
    const { id_pengguna } = req.params;

    if (
      !id_pengguna ||
      typeof id_pengguna !== "string" ||
      !id_pengguna.trim()
    ) {
      return res.status(400).json({
        status: "error",
        message: "ID pengguna wajib diberikan pada parameter URL.",
      });
    }

    const idBersih = id_pengguna.trim();
    const regexUUID =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!regexUUID.test(idBersih)) {
      return res.status(400).json({
        status: "error",
        message: "Format ID pengguna tidak valid.",
      });
    }

    // 3. Ambil seluruh data lengkap pengguna kecuali password
    const dataPengguna = await prisma.pengguna.findUnique({
      where: {
        id_pengguna: idBersih,
      },
      select: {
        id_pengguna: true,
        nama: true,
        email: true,
        alamat: true,
        nomor_telepon: true,
        foto_profil: true,
        umur: true,
        peran: true,
        id_google: true,
        dibuat_pada: true,
      },
    });

    // 4. Pastikan data pengguna ditemukan
    if (!dataPengguna) {
      return res.status(404).json({
        status: "error",
        message: "Data pengguna tidak ditemukan.",
      });
    }

    // 5. Kirim respons sukses
    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil data lengkap pengguna.",
      data: dataPengguna,
    });
  } catch (error) {
    console.error("Error AmbilDetailPengguna:", error);

    return res.status(500).json({
      status: "error",
      message: "Terjadi kesalahan pada server saat mengambil data pengguna.",
    });
  }
};

module.exports = {
  AmbilDetailPengguna,
};
