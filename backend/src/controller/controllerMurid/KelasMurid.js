const prisma = require("../../config/prisma.config");
const { randomUUID } = require("crypto");

// ==========================================
// 1. CONTROLLER GABUNG KELAS (MURID)
// ==========================================

const GabungKelas = async (req, res) => {
  try {
    // 1. Ambil ID pengguna dari middleware JWT
    const id_pengguna = req.user?.id_pengguna;

    if (!id_pengguna) {
      return res.status(401).json({
        message: "Pengguna tidak teridentifikasi. Silakan login kembali.",
      });
    }

    // 2. Pastikan pengguna ada dan memiliki peran MURID
    const cekPengguna = await prisma.pengguna.findUnique({
      where: {
        id_pengguna,
      },
      select: {
        id_pengguna: true,
        nama: true,
        peran: true,
      },
    });

    if (!cekPengguna) {
      return res.status(404).json({
        message: "Akun pengguna tidak ditemukan.",
      });
    }

    if (cekPengguna.peran !== "MURID") {
      return res.status(403).json({
        message:
          "Akses ditolak. Hanya pengguna dengan peran MURID yang dapat bergabung ke kelas.",
      });
    }

    // 3. Ambil kode_kelas (mendukung field kode_kelas maupun kode_gabung)
    const kodeInput = req.body.kode_kelas ?? req.body.kode_gabung;

    if (!kodeInput || typeof kodeInput !== "string" || !kodeInput.trim()) {
      return res.status(400).json({
        message: "Kode kelas wajib diisi.",
      });
    }

    const kodeBersih = kodeInput.trim().toUpperCase();

    if (kodeBersih.length > 20) {
      return res.status(400).json({
        message: "Kode kelas maksimal 20 karakter.",
      });
    }

    if (!/^[A-Z0-9]+$/.test(kodeBersih)) {
      return res.status(400).json({
        message: "Kode kelas hanya boleh berisi huruf dan angka.",
      });
    }

    // 4. Cari data kelas berdasarkan kode_gabung
    const kelasDitemukan = await prisma.kelas.findUnique({
      where: {
        kode_gabung: kodeBersih,
      },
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
    });

    if (!kelasDitemukan) {
      return res.status(404).json({
        message:
          "Kode kelas tidak ditemukan. Periksa kembali kode kelas yang dimasukkan.",
      });
    }

    // 5. Cek apakah murid sudah bergabung di kelas ini sebelumnya
    const sudahBergabung = await prisma.anggota_kelas.findUnique({
      where: {
        id_kelas_id_siswa: {
          id_kelas: kelasDitemukan.id_kelas,
          id_siswa: id_pengguna,
        },
      },
    });

    if (sudahBergabung) {
      return res.status(409).json({
        message: "Kamu sudah bergabung di kelas ini.",
      });
    }

    // 6. Cek apakah kuota maksimal murid pada kelas sudah penuh
    const jumlahMuridSaatIni = kelasDitemukan._count.anggota_kelas;

    if (jumlahMuridSaatIni >= kelasDitemukan.maksimal_murid) {
      return res.status(400).json({
        message: `Kelas sudah penuh (maksimal ${kelasDitemukan.maksimal_murid} murid).`,
      });
    }

    // 7. Simpan murid ke tabel anggota_kelas
    const anggotaBaru = await prisma.anggota_kelas.create({
      data: {
        id_anggota: randomUUID(),
        id_kelas: kelasDitemukan.id_kelas,
        id_siswa: id_pengguna,
        bergabung_pada: new Date(),
      },
    });

    // 8. Siapkan data kelas lengkap untuk dikirim ke frontend
    const dataKelas = {
      id_anggota: anggotaBaru.id_anggota,
      id_kelas: kelasDitemukan.id_kelas,
      nama_kelas: kelasDitemukan.nama_kelas,
      deskripsi: kelasDitemukan.deskripsi,
      kode_gabung: kelasDitemukan.kode_gabung,
      maksimal_murid: kelasDitemukan.maksimal_murid,
      jumlah_murid: jumlahMuridSaatIni + 1,
      nama_guru: kelasDitemukan.pengguna?.nama || "Guru",
      dibuat_pada: kelasDitemukan.dibuat_pada,
      bergabung_pada: anggotaBaru.bergabung_pada,
    };

    // 9. Kirim respons berhasil beserta data kelas
    return res.status(201).json({
      status: "success",
      message: `Berhasil bergabung ke kelas ${kelasDitemukan.nama_kelas}.`,
      data: dataKelas,
    });
  } catch (error) {
    console.error("Error GabungKelas:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Kamu sudah terdaftar sebagai anggota di kelas ini.",
      });
    }

    return res.status(500).json({
      message: "Terjadi kesalahan pada server saat bergabung ke kelas.",
    });
  }
};

// ==========================================
// 2. CONTROLLER AMBIL DAFTAR KELAS MURID
// ==========================================

const AmbilKelasMurid = async (req, res) => {
  try {
    // 1. Ambil ID pengguna dari middleware JWT
    const id_pengguna = req.user?.id_pengguna;

    if (!id_pengguna) {
      return res.status(401).json({
        message: "Pengguna tidak terautentikasi.",
      });
    }

    // 2. Ambil semua data kelas yang diikuti murid berdasarkan id_siswa
    const daftarKeanggotaan = await prisma.anggota_kelas.findMany({
      where: {
        id_siswa: id_pengguna,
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

    // 3. Rapikan format data kelas agar mudah dibaca di frontend
    const dataKelas = daftarKeanggotaan.map((item) => ({
      id_anggota: item.id_anggota,
      id_kelas: item.kelas.id_kelas,
      nama_kelas: item.kelas.nama_kelas,
      deskripsi: item.kelas.deskripsi,
      kode_gabung: item.kelas.kode_gabung,
      maksimal_murid: item.kelas.maksimal_murid,
      jumlah_murid: item.kelas._count.anggota_kelas,
      nama_guru: item.kelas.pengguna?.nama || "Guru",
      dibuat_pada: item.kelas.dibuat_pada,
      bergabung_pada: item.bergabung_pada,
    }));

    // 4. Kirim respons
    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil daftar kelas murid.",
      jumlah: dataKelas.length,
      data: dataKelas,
    });
  } catch (error) {
    console.error("Error AmbilKelasMurid:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan pada server saat mengambil data kelas.",
    });
  }
};

module.exports = {
  GabungKelas,
  AmbilKelasMurid,
};
