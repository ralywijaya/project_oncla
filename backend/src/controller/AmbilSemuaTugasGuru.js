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
// AMBIL SEMUA TUGAS YANG DIBUAT GURU
// ==========================================

const AmbilSemuaTugasGuru = async (req, res) => {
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

    // 3. Validasi opsional query filter status tugas
    const { status } = req.query;
    const statusDiizinkan = ["DRAF", "DIPUBLIKASIKAN", "AKTIF", "SELESAI"];

    if (status !== undefined) {
      if (typeof status !== "string" || !status.trim()) {
        return res.status(400).json({
          status: "error",
          message: "Parameter filter status tidak boleh kosong.",
        });
      }

      if (!statusDiizinkan.includes(status.trim().toUpperCase())) {
        return res.status(400).json({
          status: "error",
          message: `Filter status tidak valid. Pilihan: ${statusDiizinkan.join(", ")}.`,
        });
      }
    }

    // 4. Ambil seluruh tugas yang dibuat oleh guru berdasarkan id_guru
    const daftarTugasRaw = await prisma.tugas.findMany({
      where: {
        id_guru: pengguna.id_pengguna,
        ...(status ? { status: status.trim().toUpperCase() } : {}),
      },
      orderBy: {
        dibuat_pada: "desc",
      },
      include: {
        file_tugas: {
          select: {
            id_file: true,
            nama_file: true,
            alamat_file: true,
            jenis_file: true,
            ukuran_file: true,
            dibuat_pada: true,
          },
        },
        link_kuis: {
          select: {
            id_link_kuis: true,
            url_kuis: true,
            dibuat_pada: true,
          },
        },
        paket_soal: {
          select: {
            id_paket_soal: true,
            versi_skema: true,
            dibuat_pada: true,
          },
        },
        sasaran_tugas: {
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
        _count: {
          select: {
            pengumpulan_tugas: true,
            percobaan_kuis: true,
          },
        },
      },
    });

    // 5. Format & deduplikasi kelas sasaran pada setiap tugas
    const semuaTugas = daftarTugasRaw.map((item) => {
      const mapKelas = new Map();
      const mapSiswa = new Map();

      (item.sasaran_tugas || []).forEach((sasaran) => {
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

      const daftarKelas = Array.from(mapKelas.values());

      return {
        id_tugas: item.id_tugas,
        id_kelas: daftarKelas[0]?.id_kelas || null,
        daftar_id_kelas: daftarKelas.map((kelas) => kelas.id_kelas),
        judul: item.judul,
        deskripsi: item.deskripsi,
        jenis_tugas: item.jenis_tugas,
        tenggat_waktu: item.tenggat_waktu,
        status: item.status || "DRAF",
        dibuat_pada: item.dibuat_pada,
        daftar_kelas: daftarKelas,
        daftar_siswa_khusus: Array.from(mapSiswa.values()),
        file_tugas: item.file_tugas || [],
        link_kuis: item.link_kuis || null,
        paket_soal: item.paket_soal || null,
        jumlah_pengumpulan: item._count.pengumpulan_tugas,
        jumlah_percobaan_kuis: item._count.percobaan_kuis,
      };
    });

    // 6. Kirim respons
    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil semua tugas yang dibuat guru.",
      jumlah: semuaTugas.length,
      data: semuaTugas,
    });
  } catch (error) {
    return kirimErrorServer(
      res,
      error,
      "AmbilSemuaTugasGuru",
      "Terjadi kesalahan saat mengambil daftar tugas guru."
    );
  }
};

module.exports = {
  AmbilSemuaTugasGuru,
};
