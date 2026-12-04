const prisma = require("../config/prisma.config");

/**
 * Memastikan pengguna terautentikasi dan memiliki peran Guru.
 */
const validasiGuru = async (id_pengguna) => {
  // 1. Cek keberadaan ID pengguna dari JWT
  if (!id_pengguna) {
    return {
      valid: false,
      status: 401,
      message: "Pengguna tidak teridentifikasi. Silakan login kembali.",
    };
  }

  // 2. Cek data pengguna langsung di database
  const pengguna = await prisma.pengguna.findUnique({
    where: { id_pengguna },
    select: {
      id_pengguna: true,
      peran: true,
    },
  });

  if (!pengguna) {
    return {
      valid: false,
      status: 404,
      message: "Akun pengguna tidak ditemukan.",
    };
  }

  // 3. Validasi peran harus Guru (aman untuk format "GURU" maupun "Guru")
  if (String(pengguna.peran).toUpperCase() !== "GURU") {
    return {
      valid: false,
      status: 403,
      message: "Akses ditolak. Hanya pengguna dengan peran Guru yang diizinkan.",
    };
  }

  return {
    valid: true,
    guru: pengguna,
  };
};

module.exports = { validasiGuru };