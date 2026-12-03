const prisma = require("../../config/prisma.config");
const {
  validasiAksesMurid,
  errorServer,
} = require("./ValidasiMurid");

// =====================================================
// AMBIL DATA DASHBOARD UTAMA MURID
// =====================================================

const AmbilDashboardMurid = async (req, res) => {
  try {
    // 1. Validasi sesi & peran MURID
    const akses = await validasiAksesMurid(req);
    if (!akses.valid) {
      return res.status(akses.status).json({ message: akses.message });
    }

    const { id_pengguna } = akses;

    // 2. Ambil semua kelas yang diikuti murid
    const keanggotaan = await prisma.anggota_kelas.findMany({
      where: { id_siswa: id_pengguna },
      orderBy: { bergabung_pada: "desc" },
      include: {
        kelas: {
          include: {
            pengguna: {
              select: {
                id_pengguna: true,
                nama: true,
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

    const daftarIdKelas = keanggotaan.map((k) => k.id_kelas);

    const kelasDiikuti = keanggotaan.map((item) => ({
      id_anggota: item.id_anggota,
      id_kelas: item.kelas.id_kelas,
      nama_kelas: item.kelas.nama_kelas,
      deskripsi: item.kelas.deskripsi,
      kode_gabung: item.kelas.kode_gabung,
      maksimal_murid: item.kelas.maksimal_murid,
      jumlah_murid: item.kelas._count.anggota_kelas,
      nama_guru: item.kelas.pengguna?.nama || "Guru",
      bergabung_pada: item.bergabung_pada,
    }));

    // Filter sasaran dari kelas yang diikuti ATAU langsung ke id_siswa
    const kondisiSasaran = [
      { id_siswa: id_pengguna },
      ...(daftarIdKelas.length > 0 ? [{ id_kelas: { in: daftarIdKelas } }] : []),
    ];

    // 3. Jalankan 4 query secara paralel (tugas, materi, aktivitas pengumpulan, dan profil murid)
    const [sasaranTugas, sasaranMateri, riwayatPengumpulan, dataMurid] =
      await Promise.all([
        prisma.sasaran_tugas.findMany({
          where: { OR: kondisiSasaran },
          include: {
            kelas: {
              select: {
                id_kelas: true,
                nama_kelas: true,
              },
            },
            tugas: {
              include: {
                pengumpulan_tugas: {
                  where: { id_siswa: id_pengguna },
                  include: {
                    penilaian: true,
                  },
                },
              },
            },
          },
          orderBy: {
            tugas: {
              dibuat_pada: "desc",
            },
          },
        }),

        prisma.sasaran_materi.findMany({
          where: { OR: kondisiSasaran },
          select: {
            id_materi: true,
          },
        }),

        prisma.pengumpulan_tugas.findMany({
          where: { id_siswa: id_pengguna },
          include: {
            penilaian: true,
            tugas: {
              include: {
                sasaran_tugas: {
                  include: {
                    kelas: {
                      select: {
                        id_kelas: true,
                        nama_kelas: true,
                      },
                    },
                  },
                },
              },
            },
          },
          orderBy: {
            dikumpulkan_pada: "desc",
          },
        }),

        // Query profil murid berdasarkan id_pengguna dari database
        prisma.pengguna.findUnique({
          where: { id_pengguna },
          select: {
            nama: true,          // Mengambil nama murid
            foto_profil: true,   // Mengambil foto profil murid
          },
        }),
      ]);

    // 4. Deduplikasi tugas & pisahkan yang belum dikerjakan
    const mapTugas = new Map();

    sasaranTugas.forEach((item) => {
      const t = item.tugas;
      if (!t) return;

      const pengumpulanSiswa = t.pengumpulan_tugas?.[0] || null;
      const namaKelas = item.kelas?.nama_kelas;
      const idKelas = item.kelas?.id_kelas; // Ambil id_kelas dari relasi kelas sasaran_tugas

      if (!mapTugas.has(t.id_tugas)) {
        mapTugas.set(t.id_tugas, {
          id_tugas: t.id_tugas,
          id_kelas: idKelas || t.id_kelas || null, // Ditambahkan: id_kelas tunggal
          judul: t.judul,
          deskripsi: t.deskripsi,
          jenis_tugas: t.jenis_tugas,
          tenggat_waktu: t.tenggat_waktu,
          dibuat_pada: t.dibuat_pada,
          daftar_kelas: namaKelas ? [namaKelas] : [],
          daftar_id_kelas: idKelas ? [idKelas] : [], // Ditambahkan: list id_kelas untuk deduplikasi
          sudah_dikerjakan: Boolean(pengumpulanSiswa),
        });
      } else {
        const existing = mapTugas.get(t.id_tugas);
        if (namaKelas && !existing.daftar_kelas.includes(namaKelas)) {
          existing.daftar_kelas.push(namaKelas);
        }
        if (idKelas && !existing.daftar_id_kelas.includes(idKelas)) {
          existing.daftar_id_kelas.push(idKelas);
        }
      }
    });

    const semuaTugas = Array.from(mapTugas.values());
    const tugasBelumDikerjakan = semuaTugas.filter((t) => !t.sudah_dikerjakan);
    const tugasSudahDikerjakan = semuaTugas.filter((t) => t.sudah_dikerjakan);

    // 5. Hitung jumlah materi unik
    const totalMateriUnik = new Set(
      sasaranMateri.map((item) => item.id_materi)
    ).size;

    // 6. Format riwayat aktivitas pengumpulan tugas murid
    const aktivitasPengumpulan = riwayatPengumpulan.map((item) => {
      const kelasTerkait = (item.tugas?.sasaran_tugas || [])
        .map((s) => s.kelas?.nama_kelas)
        .filter(Boolean);

      // Ambil kumpulan id_kelas yang terkait
      const daftarIdKelas = (item.tugas?.sasaran_tugas || [])
        .map((s) => s.kelas?.id_kelas)
        .filter(Boolean);

      return {
        id_pengumpulan: item.id_pengumpulan,
        id_tugas: item.id_tugas,
        id_kelas: daftarIdKelas[0] || null, // Ditambahkan: id_kelas tunggal (mengambil kelas pertama yang terkait)
        daftar_id_kelas: [...new Set(daftarIdKelas)], // Ditambahkan: daftar semua id_kelas unik yang terkait
        judul_tugas: item.tugas?.judul || "Tugas",
        nama_kelas: [...new Set(kelasTerkait)].join(", ") || "Kelas",
        status_pengumpulan: item.status || "DIKUMPULKAN",
        dikumpulkan_pada: item.dikumpulkan_pada,
        status_penilaian: item.penilaian ? "SUDAH_DINILAI" : "BELUM_DINILAI",
        nilai: item.penilaian?.nilai ?? null,
        
        // --- DITAMBAHKAN DI SINI ---
        nama_pengguna: dataMurid?.nama || "Murid", // Nama murid yang melakukan aktivitas pengumpulan
        foto_profil: dataMurid?.foto_profil || null, // Foto profil murid yang melakukan pengumpulan
      };
    });

    // 7. Kirim respons dashboard
    return res.status(200).json({
      status: "success",
      data: {
        profil: {
          id_pengguna: id_pengguna,
          nama_pengguna: dataMurid?.nama || "Murid", // Mengambil nama yang terdaftar di database
          foto_profil: dataMurid?.foto_profil || null, // URL foto profil murid
        },
        statistik: {
          id_pengguna: id_pengguna, // Membantu verifikasi ID pengguna
          jumlah_kelas: kelasDiikuti.length,
          total_tugas: semuaTugas.length,
          tugas_belum_dikerjakan: tugasBelumDikerjakan.length,
          tugas_sudah_dikerjakan: tugasSudahDikerjakan.length,
          total_materi: totalMateriUnik,
        },
        kelas_diikuti: kelasDiikuti,
        tugas_belum_dikerjakan: tugasBelumDikerjakan,
        aktivitas_pengumpulan: aktivitasPengumpulan,
      },
    });
  } catch (error) {
    return errorServer(
      res,
      error,
      "AmbilDashboardMurid",
      "Gagal mengambil data dashboard murid."
    );
  }
};

module.exports = {
  AmbilDashboardMurid,
};