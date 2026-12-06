const prisma = require("../../config/prisma.config");

// =====================================================
// 1. VALIDASI FORMAT UUID
// =====================================================
// Mencegah error query Prisma jika parameter URL (id_kelas / id_tugas)
// diisi teks sembarangan oleh pengguna.
const isValidUUID = (value) => {
  if (typeof value !== "string") return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value.trim()
  );
};

// =====================================================
// 2. VALIDASI AKSES PENGGUNA & PERAN MURID
// =====================================================
// Memastikan req.user.id_pengguna dari JWT valid dan benar-benar
// terdaftar sebagai MURID di database.
const validasiAksesMurid = async (req) => {
  const id_pengguna = req.user?.id_pengguna;

  if (!id_pengguna || !isValidUUID(id_pengguna)) {
    return {
      valid: false,
      status: 401,
      message: "Sesi login tidak valid. Silakan login kembali.",
    };
  }

  const pengguna = await prisma.pengguna.findUnique({
    where: { id_pengguna },
    select: {
      id_pengguna: true,
      nama: true,
      email: true,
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

  if (pengguna.peran !== "MURID") {
    return {
      valid: false,
      status: 403,
      message:
        "Akses ditolak. Fitur ini hanya untuk pengguna dengan peran MURID.",
    };
  }

  return {
    valid: true,
    id_pengguna: pengguna.id_pengguna,
    pengguna,
  };
};

// =====================================================
// 3. CEK KEANGGOTAAN MURID DI DALAM KELAS
// =====================================================
// Memastikan murid benar-benar anggota kelas tertentu sebelum
// diizinkan melihat isi kelas (detail kelas, materi, tugas, murid).
const cekKeanggotaanKelas = async (id_kelas, id_siswa) => {
  return prisma.anggota_kelas.findUnique({
    where: {
      id_kelas_id_siswa: {
        id_kelas,
        id_siswa,
      },
    },
  });
};

// =====================================================
// 4. PENANGANAN ERROR SERVER TERPUSAT
// =====================================================
// Menyembunyikan detail error internal database dari client
// demi keamanan produksi, sambil mencatatnya di console server.
const errorServer = (res, error, lokasi, pesanUser) => {
  console.error(`[ERROR ${lokasi}]:`, error);

  return res.status(500).json({
    status: "error",
    message: pesanUser || "Terjadi kesalahan pada server.",
  });
};

module.exports = {
  isValidUUID,
  validasiAksesMurid,
  cekKeanggotaanKelas,
  errorServer,
};
