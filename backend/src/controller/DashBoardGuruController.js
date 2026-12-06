const prisma = require("../config/prisma.config");

// ==========================================
// AMBIL DATA DASHBOARD GURU
// ==========================================

const AmbilDashboardGuru = async (req, res) => {
  try {
    // 1. Ambil ID pengguna dari middleware JWT
    const id_pengguna = req.user?.id_pengguna;

    if (!id_pengguna) {
      return res.status(401).json({
        message: "Pengguna tidak teridentifikasi. Silakan login kembali.",
      });
    }

    // 2. Validasi pengguna ada di database dan memiliki peran GURU
    const cekGuru = await prisma.pengguna.findUnique({
      where: {
        id_pengguna,
      },
      select: {
        id_pengguna: true,
        nama: true,
        peran: true,
      },
    });

    if (!cekGuru) {
      return res.status(404).json({
        message: "Akun pengguna tidak ditemukan.",
      });
    }

    if (cekGuru.peran !== "GURU") {
      return res.status(403).json({
        message: "Akses ditolak. Halaman ini hanya dapat diakses oleh guru.",
      });
    }

    // 3. Validasi opsional query limit aktivitas (default 10)
    const { limit_aktivitas } = req.query;
    let batasAktivitas = 10;

    if (limit_aktivitas !== undefined) {
      const angkaLimit = Number(limit_aktivitas);

      if (!Number.isInteger(angkaLimit) || angkaLimit <= 0 || angkaLimit > 50) {
        return res.status(400).json({
          message:
            "Parameter limit_aktivitas harus berupa angka bulat antara 1 sampai 50.",
        });
      }

      batasAktivitas = angkaLimit;
    }

    // 4. Jalankan seluruh query dashboard secara paralel
    const [
      dataKelas,
      daftarSiswaUnik,
      jumlahTugasAktif,
      jumlahBelumDinilai,
      jumlahSudahDinilai,
      aktivitasPengumpulan,
    ] = await Promise.all([
      // A. Daftar seluruh kelas yang dibuat guru (terbaru di atas)
      prisma.kelas.findMany({
        where: {
          id_guru: id_pengguna,
        },
        orderBy: {
          dibuat_pada: "desc",
        },
        include: {
          _count: {
            select: {
              anggota_kelas: true,
            },
          },
        },
      }),

      // B. Daftar siswa unik dari seluruh kelas milik guru
      prisma.anggota_kelas.findMany({
        where: {
          kelas: {
            id_guru: id_pengguna,
          },
        },
        distinct: ["id_siswa"],
        select: {
          id_siswa: true,
        },
      }),

      // C. Jumlah tugas aktif yang dibuat guru
      prisma.tugas.count({
        where: {
          id_guru: id_pengguna,
          status: {
            in: ["AKTIF", "TERBIT", "DITERBITKAN"],
          },
        },
      }),

      // D. Jumlah pengumpulan tugas siswa yang BELUM dinilai (filter via id_tugas -> id_guru)
      prisma.pengumpulan_tugas.count({
        where: {
          tugas: {
            id_guru: id_pengguna,
          },
          penilaian: null,
          NOT: {
            status: "DINILAI",
          },
        },
      }),

      // E. Jumlah pengumpulan tugas siswa yang SUDAH dinilai (filter via id_tugas -> id_guru)
      prisma.pengumpulan_tugas.count({
        where: {
          tugas: {
            id_guru: id_pengguna,
          },
          OR: [
            {
              penilaian: {
                isNot: null,
              },
            },
            {
              status: "DINILAI",
            },
          ],
        },
      }),

      // F. Aktivitas pengumpulan tugas siswa diurutkan dari tanggal pengumpulan terbaru
      prisma.pengumpulan_tugas.findMany({
        where: {
          tugas: {
            id_guru: id_pengguna,
          },
        },
        orderBy: {
          dikumpulkan_pada: "desc",
        },
        take: batasAktivitas,
        include: {
          pengguna: {
            select: {
              id_pengguna: true,
              nama: true,
              foto_profil: true,
            },
          },
          tugas: {
            select: {
              id_tugas: true,
              judul: true,
              // KOREKSI DI SINI:
              // Karena model `tugas` tidak punya id_kelas, kita ambil lewat tabel `sasaran_tugas`
              sasaran_tugas: {
                select: {
                  id_kelas: true,
                  id_siswa: true,
                },
              },
            },
          },
          penilaian: {
            select: {
              id_penilaian: true,
              nilai: true,
              dinilai_pada: true,
            },
          },
        },
      }),
    ]);

    // 5. Rapikan format data kelas
    const kelasFormatted = dataKelas.map((item) => ({
      id_kelas: item.id_kelas,
      nama_kelas: item.nama_kelas,
      deskripsi: item.deskripsi,
      kode_gabung: item.kode_gabung,
      maksimal_murid: item.maksimal_murid,
      jumlah_murid: item._count.anggota_kelas,
      dibuat_pada: item.dibuat_pada,
    }));

    // 6. Rapikan format data aktivitas pengumpulan tugas siswa
    const aktivitasFormatted = aktivitasPengumpulan.map((item) => {
      const sudahDinilai = Boolean(item.penilaian) || item.status === "DINILAI";

      // KOREKSI AMAN UNTUK ID KELAS:
      // Ambil daftar sasaran dari tugas tersebut.
      const sasaranList = item.tugas?.sasaran_tugas || [];

      // Cari id_kelas yang sesuai. Diutamakan sasaran tugas yang memiliki id_kelas yang tidak kosong.
      // Kita juga bisa menyaring berdasarkan id_siswa yang sedang mengumpulkan jika merupakan tugas spesifik.
      const sasaranMatch = sasaranList.find(
        (sasaran) =>
          sasaran.id_kelas &&
          (!sasaran.id_siswa || sasaran.id_siswa === item.id_siswa)
      );

      // Sediakan fallback ke sasaran mana pun yang memiliki id_kelas jika tidak ada pencocokan spesifik
      const idKelas =
        sasaranMatch?.id_kelas ||
        sasaranList.find((s) => s.id_kelas)?.id_kelas ||
        null;

      return {
        id_pengumpulan: item.id_pengumpulan,
        id_tugas: item.id_tugas,
        id_kelas: idKelas, // DITAMBAHKAN: Mendapatkan ID Kelas dari relasi yang valid
        id_siswa: item.id_siswa,
        nama_siswa: item.pengguna?.nama || "Siswa",
        foto_profil: item.pengguna?.foto_profil || null,
        judul_tugas: item.tugas?.judul || "Tugas",
        status_penilaian: sudahDinilai ? "SUDAH_DINILAI" : "BELUM_DINILAI",
        nilai: item.penilaian?.nilai ?? null,
        dikumpulkan_pada: item.dikumpulkan_pada,
      };
    });

    // 7. Kirim respons ke frontend
    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil data dashboard guru.",
      data: {
        statistik: {
          jumlah_siswa: daftarSiswaUnik.length,
          jumlah_kelas: dataKelas.length,
          tugas_aktif: jumlahTugasAktif,
          belum_dinilai: jumlahBelumDinilai,
          sudah_dinilai: jumlahSudahDinilai,
        },
        kelas_terbaru: kelasFormatted,
        aktivitas_murid: aktivitasFormatted,
      },
    });
  } catch (error) {
    console.error("Error AmbilDashboardGuru:", error);

    return res.status(500).json({
      message:
        "Terjadi kesalahan pada server saat mengambil data dashboard guru.",
    });
  }
};

module.exports = {
  AmbilDashboardGuru,
};
