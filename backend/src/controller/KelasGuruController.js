const prisma = require("../config/prisma.config");
const { randomUUID, randomBytes } = require("crypto");
const { validasiGuru } = require("./ValidasiGuru");

// ==========================================
// 1. CONTROLLER BUAT KELAS (KHUSUS GURU)
// ==========================================

const BuatKelas = async (req, res) => {
  try {
    // 1. Validasi autentikasi & pastikan peran pengguna adalah Guru
    const cekGuru = await validasiGuru(req.user?.id_pengguna);
    if (!cekGuru.valid) {
      return res.status(cekGuru.status).json({
        message: cekGuru.message,
      });
    }

    const id_pengguna = cekGuru.guru.id_pengguna;

    // 2. Ambil data dari req.body
    const { nama_kelas, deskripsi, maksimal_murid } = req.body;

    // 3. Validasi nama kelas
    if (!nama_kelas || typeof nama_kelas !== "string" || !nama_kelas.trim()) {
      return res.status(400).json({
        message: "Nama kelas wajib diisi.",
      });
    }

    if (nama_kelas.trim().length > 100) {
      return res.status(400).json({
        message: "Nama kelas maksimal 100 karakter.",
      });
    }

    // 4. Validasi deskripsi
    if (
      deskripsi !== undefined &&
      deskripsi !== null &&
      typeof deskripsi !== "string"
    ) {
      return res.status(400).json({
        message: "Deskripsi harus berupa teks.",
      });
    }

    // 5. Validasi maksimal murid
    if (
      maksimal_murid === undefined ||
      !Number.isInteger(Number(maksimal_murid)) ||
      Number(maksimal_murid) <= 0
    ) {
      return res.status(400).json({
        message: "Maksimal murid harus berupa angka bulat lebih dari 0.",
      });
    }

    if (Number(maksimal_murid) > 200) {
      return res.status(400).json({
        message: "Maksimal murid dalam satu kelas adalah 200.",
      });
    }

    // 6. Membuat kode gabung sepanjang 6 karakter
    let kode_gabung;
    let kodeTersedia = false;

    for (let i = 0; i < 5; i++) {
      kode_gabung = randomBytes(3).toString("hex").toUpperCase();

      const cekKode = await prisma.kelas.findUnique({
        where: {
          kode_gabung,
        },
      });

      if (!cekKode) {
        kodeTersedia = true;
        break;
      }
    }

    if (!kodeTersedia) {
      return res.status(500).json({
        message: "Gagal membuat kode kelas. Silakan coba kembali.",
      });
    }

    // 7. Simpan kelas ke database
    const kelasBaru = await prisma.kelas.create({
      data: {
        id_kelas: randomUUID(),
        id_guru: id_pengguna,
        nama_kelas: nama_kelas.trim(),
        deskripsi: deskripsi?.trim() || null,
        maksimal_murid: Number(maksimal_murid),
        kode_gabung,
        dibuat_pada: new Date(),
      },
    });

    // 8. Kirim respons
    return res.status(201).json({
      status: "success",
      message: "Kelas berhasil dibuat.",
      data: kelasBaru,
    });
  } catch (error) {
    console.error("Error BuatKelas:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Kode kelas sudah digunakan. Silakan coba kembali.",
      });
    }

    return res.status(500).json({
      message: "Terjadi kesalahan saat membuat kelas.",
    });
  }
};

// ==========================================
// 2. CONTROLLER EDIT KELAS (KHUSUS GURU)
// ==========================================

const EditKelas = async (req, res) => {
  try {
    // 1. Validasi autentikasi & pastikan peran pengguna adalah Guru
    const cekGuru = await validasiGuru(req.user?.id_pengguna);
    if (!cekGuru.valid) {
      return res.status(cekGuru.status).json({
        message: cekGuru.message,
      });
    }

    const id_pengguna = cekGuru.guru.id_pengguna;

    // 2. Ambil ID kelas dari params
    const { id_kelas } = req.params;

    if (!id_kelas) {
      return res.status(400).json({
        message: "ID kelas wajib diberikan.",
      });
    }

    // 3. Ambil data dari req.body
    const { nama_kelas, deskripsi, maksimal_murid } = req.body;

    // 4. Pastikan ada data yang ingin diedit
    if (
      nama_kelas === undefined &&
      deskripsi === undefined &&
      maksimal_murid === undefined
    ) {
      return res.status(400).json({
        message: "Tidak ada data yang ingin diperbarui.",
      });
    }

    // 5. Validasi nama kelas jika dikirim
    if (nama_kelas !== undefined) {
      if (typeof nama_kelas !== "string" || !nama_kelas.trim()) {
        return res.status(400).json({
          message: "Nama kelas tidak boleh kosong.",
        });
      }

      if (nama_kelas.trim().length > 100) {
        return res.status(400).json({
          message: "Nama kelas maksimal 100 karakter.",
        });
      }
    }

    // 6. Validasi deskripsi jika dikirim
    if (
      deskripsi !== undefined &&
      deskripsi !== null &&
      typeof deskripsi !== "string"
    ) {
      return res.status(400).json({
        message: "Deskripsi harus berupa teks.",
      });
    }

    // 7. Validasi maksimal murid jika dikirim
    if (maksimal_murid !== undefined) {
      if (
        !Number.isInteger(Number(maksimal_murid)) ||
        Number(maksimal_murid) <= 0
      ) {
        return res.status(400).json({
          message: "Maksimal murid harus berupa angka bulat lebih dari 0.",
        });
      }

      if (Number(maksimal_murid) > 200) {
        return res.status(400).json({
          message: "Maksimal murid dalam satu kelas adalah 200.",
        });
      }
    }

    // 8. Cari kelas berdasarkan ID kelas dan kepemilikan Guru
    const cekKelas = await prisma.kelas.findFirst({
      where: {
        id_kelas,
        id_guru: id_pengguna,
      },
      include: {
        _count: {
          select: {
            anggota_kelas: true,
          },
        },
      },
    });

    if (!cekKelas) {
      return res.status(404).json({
        message: "Kelas tidak ditemukan atau bukan milik Anda.",
      });
    }

    // 9. Pastikan maksimal murid tidak kurang dari jumlah anggota saat ini
    if (maksimal_murid !== undefined) {
      const jumlahMurid = cekKelas._count.anggota_kelas;

      if (Number(maksimal_murid) < jumlahMurid) {
        return res.status(400).json({
          message: `Maksimal murid tidak boleh kurang dari jumlah anggota saat ini (${jumlahMurid} murid).`,
        });
      }
    }

    // 10. Siapkan data yang akan diperbarui
    const dataUpdate = {};

    if (nama_kelas !== undefined) {
      dataUpdate.nama_kelas = nama_kelas.trim();
    }

    if (deskripsi !== undefined) {
      dataUpdate.deskripsi = deskripsi?.trim() || null;
    }

    if (maksimal_murid !== undefined) {
      dataUpdate.maksimal_murid = Number(maksimal_murid);
    }

    // 11. Update data kelas
    const kelasDiperbarui = await prisma.kelas.update({
      where: {
        id_kelas,
      },
      data: dataUpdate,
    });

    // 12. Kirim respons
    return res.status(200).json({
      status: "success",
      message: "Kelas berhasil diperbarui.",
      data: kelasDiperbarui,
    });
  } catch (error) {
    console.error("Error EditKelas:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat memperbarui kelas.",
    });
  }
};

// ==========================================
// 3. CONTROLLER AMBIL KELAS GURU
// ==========================================

const AmbilKelasGuru = async (req, res) => {
  try {
    // 1. Ambil ID pengguna dari middleware JWT
    const id_pengguna = req.user?.id_pengguna;

    // 2. Validasi ID pengguna
    if (!id_pengguna) {
      return res.status(401).json({
        message: "Pengguna tidak terautentikasi",
      });
    }

    // 3. Ambil semua kelas berdasarkan ID guru
    const dataKelas = await prisma.kelas.findMany({
      where: {
        id_guru: id_pengguna,
      },
    });

    // 4. Kirim response
    return res.status(200).json({
      message: "Berhasil mengambil data kelas",
      jumlah: dataKelas.length,
      data: dataKelas,
    });
  } catch (error) {
    console.error("Error get kelas guru:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan pada server",
    });
  }
};

module.exports = {
  BuatKelas,
  EditKelas,
  AmbilKelasGuru,
};