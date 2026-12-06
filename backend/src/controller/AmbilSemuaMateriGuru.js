const prisma = require("../config/prisma.config");

// ==========================================
// HELPER INTERNAL (LANGSUNG DI FILE INI)
// ==========================================

const isValidUUID = (value) => {
  if (typeof value !== "string") return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value.trim()
  );
};

const kirimErrorServer = (res, error, lokasi, pesanDefault) => {
  console.error(`[ERROR ${lokasi}]:`, error);

  if (error?.code === "P2023") {
    return res.status(400).json({
      status: "error",
      message: "Format ID tidak sesuai dengan struktur database.",
    });
  }

  return res.status(500).json({
    status: "error",
    message: pesanDefault || "Terjadi kesalahan pada server.",
  });
};

// ==========================================
// AMBIL SEMUA MATERI YANG DIBUAT GURU
// ==========================================

const AmbilSemuaMateriGuru = async (req, res) => {
  try {
    // 1. Ambil & validasi ID pengguna dari middleware JWT
    const id_pengguna = req.user?.id_pengguna;

    if (!id_pengguna) {
      return res.status(401).json({
        status: "error",
        message: "Pengguna tidak teridentifikasi. Silakan login kembali.",
      });
    }

    if (!isValidUUID(id_pengguna)) {
      return res.status(401).json({
        status: "error",
        message: "Format sesi pengguna tidak valid. Silakan login ulang.",
      });
    }

    // 2. Pastikan akun terdaftar dan memiliki peran GURU
    const pengguna = await prisma.pengguna.findUnique({
      where: {
        id_pengguna: id_pengguna.trim(),
      },
      select: {
        id_pengguna: true,
        nama: true,
        peran: true,
      },
    });

    if (!pengguna) {
      return res.status(404).json({
        status: "error",
        message: "Akun pengguna tidak ditemukan.",
      });
    }

    if (pengguna.peran !== "GURU") {
      return res.status(403).json({
        status: "error",
        message:
          "Akses ditolak. Fitur ini hanya untuk pengguna dengan peran GURU.",
      });
    }

    // 3. Ambil seluruh materi yang dibuat oleh guru berdasarkan id_guru
    const daftarMateriRaw = await prisma.materi.findMany({
      where: {
        id_guru: pengguna.id_pengguna,
      },
      orderBy: {
        dibuat_pada: "desc",
      },
      include: {
        sasaran_materi: {
          include: {
            kelas: {
              select: {
                id_kelas: true,
                nama_kelas: true,
              },
            },
            pengguna: {
              select: {
                id_pengguna: true,
                nama: true,
              },
            },
          },
        },
      },
    });

    // 4. Format & deduplikasi kelas/siswa sasaran pada setiap materi
    const semuaMateri = daftarMateriRaw.map((item) => {
      const mapKelas = new Map();
      const mapSiswa = new Map();

      (item.sasaran_materi || []).forEach((sasaran) => {
        if (sasaran.kelas && !mapKelas.has(sasaran.kelas.id_kelas)) {
          mapKelas.set(sasaran.kelas.id_kelas, {
            id_kelas: sasaran.kelas.id_kelas,
            nama_kelas: sasaran.kelas.nama_kelas,
          });
        }

        if (sasaran.pengguna && !mapSiswa.has(sasaran.pengguna.id_pengguna)) {
          mapSiswa.set(sasaran.pengguna.id_pengguna, {
            id_pengguna: sasaran.pengguna.id_pengguna,
            nama: sasaran.pengguna.nama,
          });
        }
      });

      return {
        id_materi: item.id_materi,
        judul: item.judul,
        deskripsi: item.deskripsi,
        alamat_file: item.alamat_file,
        jenis_file: item.jenis_file,
        dibuat_pada: item.dibuat_pada,
        nama_guru: pengguna.nama,
        daftar_kelas: Array.from(mapKelas.values()),
        daftar_siswa_khusus: Array.from(mapSiswa.values()),
      };
    });

    // 5. Kirim respons
    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil semua materi yang dibuat guru.",
      jumlah: semuaMateri.length,
      data: semuaMateri,
    });
  } catch (error) {
    return kirimErrorServer(
      res,
      error,
      "AmbilSemuaMateriGuru",
      "Terjadi kesalahan saat mengambil daftar materi guru."
    );
  }
};

module.exports = {
  AmbilSemuaMateriGuru,
};
