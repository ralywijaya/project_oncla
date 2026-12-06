const prisma = require("../../config/prisma.config");
const { randomUUID } = require("crypto");
const {
  isValidUUID,
  validasiAksesMurid,
  cekKeanggotaanKelas,
  errorServer,
} = require("./ValidasiMurid");

// =====================================================
// 1. GABUNG KELAS MENGGUNAKAN KODE GABUNG
// =====================================================

const GabungKelasMurid = async (req, res) => {
  try {
    // 1. Validasi sesi & peran MURID
    const akses = await validasiAksesMurid(req);
    if (!akses.valid) {
      return res.status(akses.status).json({ message: akses.message });
    }

    const { id_pengguna } = akses;

    // 2. Ambil dan bersihkan kode kelas dari body
    const kodeInput = req.body.kode_kelas ?? req.body.kode_gabung;

    if (!kodeInput || typeof kodeInput !== "string" || !kodeInput.trim()) {
      return res.status(400).json({
        message: "Kode kelas wajib diisi.",
      });
    }

    const kodeBersih = kodeInput.trim().toUpperCase();

    if (kodeBersih.length > 20 || !/^[A-Z0-9]+$/.test(kodeBersih)) {
      return res.status(400).json({
        message: "Kode kelas maksimal 20 karakter dan hanya boleh huruf/angka.",
      });
    }

    // 3. Cari kelas berdasarkan kode_gabung
    const kelas = await prisma.kelas.findUnique({
      where: { kode_gabung: kodeBersih },
      include: {
        pengguna: {
          select: {
            id_pengguna: true,
            nama: true,
            foto_profil: true,
          },
        },
        _count: {
          select: {
            anggota_kelas: true,
          },
        },
      },
    });

    if (!kelas) {
      return res.status(404).json({
        message:
          "Kode kelas tidak ditemukan. Periksa kembali kode dari guru Anda.",
      });
    }

    // 4. Pastikan murid belum tergabung di kelas ini
    const sudahBergabung = await cekKeanggotaanKelas(
      kelas.id_kelas,
      id_pengguna
    );

    if (sudahBergabung) {
      return res.status(409).json({
        message: "Anda sudah tergabung di dalam kelas ini.",
      });
    }

    // 5. Pastikan kapasitas kelas belum penuh
    if (kelas._count.anggota_kelas >= kelas.maksimal_murid) {
      return res.status(400).json({
        message: `Kelas sudah penuh (maksimal ${kelas.maksimal_murid} murid).`,
      });
    }

    // 6. Simpan murid sebagai anggota kelas baru
    const anggotaBaru = await prisma.anggota_kelas.create({
      data: {
        id_anggota: randomUUID(),
        id_kelas: kelas.id_kelas,
        id_siswa: id_pengguna,
        bergabung_pada: new Date(),
      },
    });

    return res.status(201).json({
      status: "success",
      message: `Berhasil bergabung ke kelas ${kelas.nama_kelas}.`,
      data: {
        id_anggota: anggotaBaru.id_anggota,
        id_kelas: kelas.id_kelas,
        nama_kelas: kelas.nama_kelas,
        deskripsi: kelas.deskripsi,
        kode_gabung: kelas.kode_gabung,
        maksimal_murid: kelas.maksimal_murid,
        jumlah_murid: kelas._count.anggota_kelas + 1,
        nama_guru: kelas.pengguna?.nama || "Guru",
        bergabung_pada: anggotaBaru.bergabung_pada,
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Anda sudah terdaftar di kelas ini.",
      });
    }
    return errorServer(
      res,
      error,
      "GabungKelasMurid",
      "Terjadi kesalahan saat bergabung ke kelas."
    );
  }
};

// =====================================================
// 2. AMBIL SEMUA KELAS YANG DIIKUTI MURID
// =====================================================

const AmbilKelasMurid = async (req, res) => {
  try {
    const akses = await validasiAksesMurid(req);
    if (!akses.valid) {
      return res.status(akses.status).json({ message: akses.message });
    }

    const daftarKeanggotaan = await prisma.anggota_kelas.findMany({
      where: {
        id_siswa: akses.id_pengguna,
      },
      orderBy: {
        bergabung_pada: "desc",
      },
      include: {
        kelas: {
          include: {
            pengguna: {
              select: {
                id_pengguna: true,
                nama: true,
                foto_profil: true,
              },
            },
            _count: {
              select: {
                anggota_kelas: true,
              },
            },
          },
        },
      },
    });

    const dataKelas = daftarKeanggotaan.map((item) => ({
      id_anggota: item.id_anggota,
      id_kelas: item.kelas.id_kelas,
      nama_kelas: item.kelas.nama_kelas,
      deskripsi: item.kelas.deskripsi,
      kode_gabung: item.kelas.kode_gabung,
      maksimal_murid: item.kelas.maksimal_murid,
      jumlah_murid: item.kelas._count.anggota_kelas,
      nama_guru: item.kelas.pengguna?.nama || "Guru",
      foto_guru: item.kelas.pengguna?.foto_profil || null,
      dibuat_pada: item.kelas.dibuat_pada,
      bergabung_pada: item.bergabung_pada,
    }));

    return res.status(200).json({
      status: "success",
      jumlah: dataKelas.length,
      data: dataKelas,
    });
  } catch (error) {
    return errorServer(
      res,
      error,
      "AmbilKelasMurid",
      "Gagal mengambil daftar kelas murid."
    );
  }
};

// =====================================================
// 3. AMBIL DETAIL SATU KELAS
// =====================================================

const AmbilDetailKelasMurid = async (req, res) => {
  try {
    const akses = await validasiAksesMurid(req);
    if (!akses.valid) {
      return res.status(akses.status).json({ message: akses.message });
    }

    const { id_kelas } = req.params;
    if (!isValidUUID(id_kelas)) {
      return res.status(400).json({ message: "Format ID kelas tidak valid." });
    }

    // Pastikan murid adalah anggota kelas yang diminta
    const keanggotaan = await prisma.anggota_kelas.findUnique({
      where: {
        id_kelas_id_siswa: {
          id_kelas,
          id_siswa: akses.id_pengguna,
        },
      },
      include: {
        kelas: {
          include: {
            pengguna: {
              select: {
                id_pengguna: true,
                nama: true,
                email: true,
                foto_profil: true,
              },
            },
            _count: {
              select: {
                anggota_kelas: true,
              },
            },
          },
        },
      },
    });

    if (!keanggotaan) {
      return res.status(404).json({
        message:
          "Kelas tidak ditemukan atau Anda belum bergabung di kelas ini.",
      });
    }

    const { kelas } = keanggotaan;

    return res.status(200).json({
      status: "success",
      data: {
        id_anggota: keanggotaan.id_anggota,
        id_kelas: kelas.id_kelas,
        nama_kelas: kelas.nama_kelas,
        deskripsi: kelas.deskripsi,
        kode_gabung: kelas.kode_gabung,
        maksimal_murid: kelas.maksimal_murid,
        jumlah_murid: kelas._count.anggota_kelas,
        nama_guru: kelas.pengguna?.nama || "Guru",
        email_guru: kelas.pengguna?.email || null,
        dibuat_pada: kelas.dibuat_pada,
        bergabung_pada: keanggotaan.bergabung_pada,
      },
    });
  } catch (error) {
    return errorServer(
      res,
      error,
      "AmbilDetailKelasMurid",
      "Gagal mengambil detail kelas."
    );
  }
};

// =====================================================
// 4. AMBIL DAFTAR MURID DI DALAM KELAS
// =====================================================

const AmbilMuridKelasMurid = async (req, res) => {
  try {
    const akses = await validasiAksesMurid(req);
    if (!akses.valid) {
      return res.status(akses.status).json({ message: akses.message });
    }

    const { id_kelas } = req.params;
    if (!isValidUUID(id_kelas)) {
      return res.status(400).json({ message: "Format ID kelas tidak valid." });
    }

    // Validasi bahwa murid tergabung di kelas ini
    const anggota = await cekKeanggotaanKelas(id_kelas, akses.id_pengguna);
    if (!anggota) {
      return res.status(403).json({
        message: "Anda tidak memiliki akses untuk melihat anggota kelas ini.",
      });
    }

    const daftarMurid = await prisma.anggota_kelas.findMany({
      where: { id_kelas },
      include: {
        pengguna: {
          select: {
            id_pengguna: true,
            nama: true,
            email: true,
            foto_profil: true,
            peran: true,
          },
        },
      },
      orderBy: {
        bergabung_pada: "desc",
      },
    });

    return res.status(200).json({
      status: "success",
      jumlah: daftarMurid.length,
      data: daftarMurid,
    });
  } catch (error) {
    return errorServer(
      res,
      error,
      "AmbilMuridKelasMurid",
      "Gagal mengambil daftar murid di kelas."
    );
  }
};

module.exports = {
  GabungKelasMurid,
  AmbilKelasMurid,
  AmbilDetailKelasMurid,
  AmbilMuridKelasMurid,
};
