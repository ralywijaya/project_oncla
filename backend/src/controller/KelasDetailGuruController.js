const prisma = require("../config/prisma.config");
const { randomUUID, randomBytes } = require("crypto");

// =====================================================
// HELPER
// =====================================================

const ambilIdGuru = async (req) => {
  const id_pengguna = req.user?.id_pengguna;

  if (!id_pengguna) return null;

  const pengguna = await prisma.pengguna.findUnique({
    where: {
      id_pengguna,
    },
    select: {
      peran: true,
    },
  });

  if (!pengguna || pengguna.peran !== "GURU") {
    return null;
  }

  return id_pengguna;
};

const errorServer = (res, error, pesan) => {
  console.error(pesan, error);

  return res.status(500).json({
    status: "error",
    message: pesan,
  });
};

const cekKepemilikanKelas = async (id_kelas, id_guru) => {
  return prisma.kelas.findFirst({
    where: {
      id_kelas,
      id_guru,
    },
  });
};

const cekKepemilikanTugas = async (id_tugas, id_guru) => {
  return prisma.tugas.findFirst({
    where: {
      id_tugas,
      id_guru,
    },
  });
};

// =====================================================
// 1. BUAT KELAS
// =====================================================

const BuatKelas = async (req, res) => {
  try {
    const id_guru = await ambilIdGuru(req);

    if (!id_guru) {
      return res.status(403).json({
        message: "Akses hanya untuk guru.",
      });
    }

    const { nama_kelas, deskripsi, maksimal_murid } = req.body;

    const maksimal = Number(maksimal_murid);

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

    if (
      deskripsi !== undefined &&
      deskripsi !== null &&
      typeof deskripsi !== "string"
    ) {
      return res.status(400).json({
        message: "Deskripsi harus berupa teks.",
      });
    }

    if (!Number.isInteger(maksimal) || maksimal < 1 || maksimal > 200) {
      return res.status(400).json({
        message: "Maksimal murid harus antara 1 sampai 200.",
      });
    }

    let kode_gabung;
    let tersedia = false;

    for (let i = 0; i < 5; i++) {
      const kode = randomBytes(3).toString("hex").toUpperCase();

      const cek = await prisma.kelas.findUnique({
        where: { kode_gabung: kode },
      });

      if (!cek) {
        kode_gabung = kode;
        tersedia = true;
        break;
      }
    }

    if (!tersedia) {
      return res.status(500).json({
        message: "Gagal membuat kode kelas.",
      });
    }

    const data = await prisma.kelas.create({
      data: {
        id_kelas: randomUUID(),
        id_guru,
        nama_kelas: nama_kelas.trim(),
        deskripsi: deskripsi?.trim() || null,
        maksimal_murid: maksimal,
        kode_gabung,
      },
    });

    return res.status(201).json({
      status: "success",
      message: "Kelas berhasil dibuat.",
      data,
    });
  } catch (error) {
    return errorServer(res, error, "Gagal membuat kelas.");
  }
};

// =====================================================
// 2. AMBIL SEMUA KELAS GURU
// =====================================================

const AmbilKelasGuru = async (req, res) => {
  try {
    const id_guru = await ambilIdGuru(req);

    if (!id_guru) {
      return res.status(403).json({
        message: "Akses hanya untuk guru.",
      });
    }

    const data = await prisma.kelas.findMany({
      where: { id_guru },
      include: {
        _count: {
          select: {
            anggota_kelas: true,
          },
        },
      },
      orderBy: {
        dibuat_pada: "desc",
      },
    });

    return res.status(200).json({
      status: "success",
      jumlah: data.length,
      data,
    });
  } catch (error) {
    return errorServer(res, error, "Gagal mengambil kelas.");
  }
};

// =====================================================
// 3. EDIT KELAS
// =====================================================

const EditKelas = async (req, res) => {
  try {
    const id_guru = await ambilIdGuru(req);

    if (!id_guru) {
      return res.status(403).json({
        message: "Akses hanya untuk guru.",
      });
    }

    const { id_kelas } = req.params;
    const { nama_kelas, deskripsi, maksimal_murid } = req.body;

    const kelas = await cekKepemilikanKelas(id_kelas, id_guru);

    if (!kelas) {
      return res.status(404).json({
        message: "Kelas tidak ditemukan atau bukan milik Anda.",
      });
    }

    if (
      nama_kelas === undefined &&
      deskripsi === undefined &&
      maksimal_murid === undefined
    ) {
      return res.status(400).json({
        message: "Tidak ada data yang diperbarui.",
      });
    }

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

    if (
      deskripsi !== undefined &&
      deskripsi !== null &&
      typeof deskripsi !== "string"
    ) {
      return res.status(400).json({
        message: "Deskripsi harus berupa teks.",
      });
    }

    const dataUpdate = {};

    if (nama_kelas !== undefined) {
      dataUpdate.nama_kelas = nama_kelas.trim();
    }

    if (deskripsi !== undefined) {
      dataUpdate.deskripsi = deskripsi?.trim() || null;
    }

    if (maksimal_murid !== undefined) {
      const maksimal = Number(maksimal_murid);

      if (!Number.isInteger(maksimal) || maksimal < 1 || maksimal > 200) {
        return res.status(400).json({
          message: "Maksimal murid harus antara 1 sampai 200.",
        });
      }

      const jumlahMurid = await prisma.anggota_kelas.count({
        where: { id_kelas },
      });

      if (maksimal < jumlahMurid) {
        return res.status(400).json({
          message: `Maksimal murid tidak boleh kurang dari ${jumlahMurid}.`,
        });
      }

      dataUpdate.maksimal_murid = maksimal;
    }

    const data = await prisma.kelas.update({
      where: { id_kelas },
      data: dataUpdate,
    });

    return res.status(200).json({
      status: "success",
      message: "Kelas berhasil diperbarui.",
      data,
    });
  } catch (error) {
    return errorServer(res, error, "Gagal memperbarui kelas.");
  }
};

// =====================================================
// 4. AMBIL MURID BERDASARKAN KELAS
// =====================================================

const AmbilMuridKelas = async (req, res) => {
  try {
    const id_guru = await ambilIdGuru(req);

    if (!id_guru) {
      return res.status(403).json({
        message: "Akses hanya untuk guru.",
      });
    }

    const { id_kelas } = req.params;

    const kelas = await cekKepemilikanKelas(id_kelas, id_guru);

    if (!kelas) {
      return res.status(404).json({
        message: "Kelas tidak ditemukan.",
      });
    }

    const data = await prisma.anggota_kelas.findMany({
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
      jumlah: data.length,
      data,
    });
  } catch (error) {
    return errorServer(res, error, "Gagal mengambil murid kelas.");
  }
};

// =====================================================
// 5. AMBIL TUGAS BERDASARKAN KELAS
// =====================================================

const AmbilTugasKelas = async (req, res) => {
  try {
    const id_guru = await ambilIdGuru(req);

    if (!id_guru) {
      return res.status(403).json({
        message: "Akses hanya untuk guru.",
      });
    }

    const { id_kelas } = req.params;

    const kelas = await cekKepemilikanKelas(id_kelas, id_guru);

    if (!kelas) {
      return res.status(404).json({
        message: "Kelas tidak ditemukan.",
      });
    }

    const sasaran = await prisma.sasaran_tugas.findMany({
      where: {
        id_kelas,
        tugas: {
          id_guru,
        },
      },
      include: {
        tugas: {
          include: {
            file_tugas: true,
            link_kuis: true,
          },
        },
      },
      orderBy: {
        tugas: {
          dibuat_pada: "desc",
        },
      },
    });

    // Mengambil data tugas saja, bukan data sasaran_tugas.
    const data = sasaran.map((item) => item.tugas);

    return res.status(200).json({
      status: "success",
      jumlah: data.length,
      data,
    });
  } catch (error) {
    return errorServer(res, error, "Gagal mengambil tugas kelas.");
  }
};

// =====================================================
// 6. BUAT TUGAS UNTUK KELAS
// =====================================================

const BuatTugas = async (req, res) => {
  try {
    const id_guru = await ambilIdGuru(req);

    if (!id_guru) {
      return res.status(403).json({
        message: "Akses hanya untuk guru.",
      });
    }

    const { id_kelas } = req.params;
    const { judul, deskripsi, jenis_tugas, tenggat_waktu, status } = req.body;

    const kelas = await cekKepemilikanKelas(id_kelas, id_guru);

    if (!kelas) {
      return res.status(404).json({
        message: "Kelas tidak ditemukan.",
      });
    }

    if (!judul || typeof judul !== "string" || !judul.trim()) {
      return res.status(400).json({
        message: "Judul tugas wajib diisi.",
      });
    }

    if (judul.trim().length > 150) {
      return res.status(400).json({
        message: "Judul maksimal 150 karakter.",
      });
    }

    if (!jenis_tugas || typeof jenis_tugas !== "string") {
      return res.status(400).json({
        message: "Jenis tugas wajib diisi.",
      });
    }

    if (
      deskripsi !== undefined &&
      deskripsi !== null &&
      typeof deskripsi !== "string"
    ) {
      return res.status(400).json({
        message: "Deskripsi harus berupa teks.",
      });
    }

    let tanggal = null;

    if (tenggat_waktu) {
      tanggal = new Date(tenggat_waktu);

      if (Number.isNaN(tanggal.getTime())) {
        return res.status(400).json({
          message: "Format tenggat waktu tidak valid.",
        });
      }
    }

    const data = await prisma.$transaction(async (tx) => {
      const tugas = await tx.tugas.create({
        data: {
          id_tugas: randomUUID(),
          id_guru,
          judul: judul.trim(),
          deskripsi: deskripsi?.trim() || null,
          jenis_tugas: jenis_tugas.trim(),
          tenggat_waktu: tanggal,
          status: status || "DRAF",
        },
      });

      await tx.sasaran_tugas.create({
        data: {
          id_sasaran: randomUUID(),
          id_tugas: tugas.id_tugas,
          id_kelas,
        },
      });

      return tugas;
    });

    return res.status(201).json({
      status: "success",
      message: "Tugas berhasil dibuat.",
      data,
    });
  } catch (error) {
    return errorServer(res, error, "Gagal membuat tugas.");
  }
};

// =====================================================
// 7. EDIT TUGAS
// =====================================================

const EditTugas = async (req, res) => {
  try {
    const id_guru = await ambilIdGuru(req);

    if (!id_guru) {
      return res.status(403).json({
        message: "Akses hanya untuk guru.",
      });
    }

    const { id_tugas } = req.params;
    const { judul, deskripsi, jenis_tugas, tenggat_waktu, status } = req.body;

    const tugas = await cekKepemilikanTugas(id_tugas, id_guru);

    if (!tugas) {
      return res.status(404).json({
        message: "Tugas tidak ditemukan atau bukan milik Anda.",
      });
    }

    const dataUpdate = {};

    if (judul !== undefined) {
      if (
        typeof judul !== "string" ||
        !judul.trim() ||
        judul.trim().length > 150
      ) {
        return res.status(400).json({
          message: "Judul wajib diisi dan maksimal 150 karakter.",
        });
      }

      dataUpdate.judul = judul.trim();
    }

    if (deskripsi !== undefined) {
      if (deskripsi !== null && typeof deskripsi !== "string") {
        return res.status(400).json({
          message: "Deskripsi harus berupa teks.",
        });
      }

      dataUpdate.deskripsi = deskripsi?.trim() || null;
    }

    if (jenis_tugas !== undefined) {
      if (typeof jenis_tugas !== "string" || !jenis_tugas.trim()) {
        return res.status(400).json({
          message: "Jenis tugas tidak valid.",
        });
      }

      dataUpdate.jenis_tugas = jenis_tugas.trim();
    }

    if (tenggat_waktu !== undefined) {
      if (!tenggat_waktu) {
        dataUpdate.tenggat_waktu = null;
      } else {
        const tanggal = new Date(tenggat_waktu);

        if (Number.isNaN(tanggal.getTime())) {
          return res.status(400).json({
            message: "Format tenggat waktu tidak valid.",
          });
        }

        dataUpdate.tenggat_waktu = tanggal;
      }
    }

    if (status !== undefined) {
      dataUpdate.status = status;
    }

    if (Object.keys(dataUpdate).length === 0) {
      return res.status(400).json({
        message: "Tidak ada data yang diperbarui.",
      });
    }

    const data = await prisma.tugas.update({
      where: { id_tugas },
      data: dataUpdate,
    });

    return res.status(200).json({
      status: "success",
      message: "Tugas berhasil diperbarui.",
      data,
    });
  } catch (error) {
    return errorServer(res, error, "Gagal memperbarui tugas.");
  }
};

// =====================================================
// 8. HAPUS TUGAS
// =====================================================

const HapusTugas = async (req, res) => {
  try {
    const id_guru = await ambilIdGuru(req);

    if (!id_guru) {
      return res.status(403).json({
        message: "Akses hanya untuk guru.",
      });
    }

    const { id_tugas } = req.params;

    const tugas = await cekKepemilikanTugas(id_tugas, id_guru);

    if (!tugas) {
      return res.status(404).json({
        message: "Tugas tidak ditemukan.",
      });
    }

    const jumlahPengumpulan = await prisma.pengumpulan_tugas.count({
      where: { id_tugas },
    });

    if (jumlahPengumpulan > 0) {
      return res.status(400).json({
        message: "Tugas sudah memiliki pengumpulan. Tugas tidak dapat dihapus.",
      });
    }

    await prisma.$transaction([
      prisma.sasaran_tugas.deleteMany({
        where: { id_tugas },
      }),
      prisma.file_tugas.deleteMany({
        where: { id_tugas },
      }),
      prisma.link_kuis.deleteMany({
        where: { id_tugas },
      }),
      prisma.paket_soal.deleteMany({
        where: { id_tugas },
      }),
      prisma.tugas.delete({
        where: { id_tugas },
      }),
    ]);

    return res.status(200).json({
      status: "success",
      message: "Tugas berhasil dihapus.",
    });
  } catch (error) {
    return errorServer(res, error, "Gagal menghapus tugas.");
  }
};

// =====================================================
// 9. AMBIL MATERI BERDASARKAN KELAS
// =====================================================

const AmbilMateriKelas = async (req, res) => {
  try {
    const id_guru = await ambilIdGuru(req);

    if (!id_guru) {
      return res.status(403).json({
        message: "Akses hanya untuk guru.",
      });
    }

    const { id_kelas } = req.params;

    const kelas = await cekKepemilikanKelas(id_kelas, id_guru);

    if (!kelas) {
      return res.status(404).json({
        message: "Kelas tidak ditemukan.",
      });
    }

    const sasaran = await prisma.sasaran_materi.findMany({
      where: {
        id_kelas,
        materi: {
          id_guru,
        },
      },
      include: {
        materi: true,
      },
      orderBy: {
        materi: {
          dibuat_pada: "desc",
        },
      },
    });

    const data = sasaran.map((item) => ({
      ...item.materi,
      id_sasaran_materi: item.id_sasaran_materi,
    }));

    return res.status(200).json({
      status: "success",
      jumlah: data.length,
      data,
    });
  } catch (error) {
    return errorServer(res, error, "Gagal mengambil materi kelas.");
  }
};

// =====================================================
// 10. EDIT MATERI
// =====================================================

const EditMateri = async (req, res) => {
  try {
    const id_guru = await ambilIdGuru(req);

    if (!id_guru) {
      return res.status(403).json({
        message: "Akses hanya untuk guru.",
      });
    }

    const { id_materi } = req.params;
    const { judul, deskripsi } = req.body;

    const materi = await prisma.materi.findFirst({
      where: {
        id_materi,
        id_guru,
      },
    });

    if (!materi) {
      return res.status(404).json({
        message: "Materi tidak ditemukan atau bukan milik Anda.",
      });
    }

    const dataUpdate = {};

    if (judul !== undefined) {
      if (
        typeof judul !== "string" ||
        !judul.trim() ||
        judul.trim().length > 150
      ) {
        return res.status(400).json({
          message: "Judul materi wajib diisi dan maksimal 150 karakter.",
        });
      }

      dataUpdate.judul = judul.trim();
    }

    if (deskripsi !== undefined) {
      if (deskripsi !== null && typeof deskripsi !== "string") {
        return res.status(400).json({
          message: "Deskripsi harus berupa teks.",
        });
      }

      dataUpdate.deskripsi = deskripsi?.trim() || null;
    }

    if (Object.keys(dataUpdate).length === 0) {
      return res.status(400).json({
        message: "Tidak ada data yang diperbarui.",
      });
    }

    const data = await prisma.materi.update({
      where: { id_materi },
      data: dataUpdate,
    });

    return res.status(200).json({
      status: "success",
      message: "Materi berhasil diperbarui.",
      data,
    });
  } catch (error) {
    return errorServer(res, error, "Gagal memperbarui materi.");
  }
};

// =====================================================
// 11. HAPUS MATERI
// =====================================================

const HapusMateri = async (req, res) => {
  try {
    const id_guru = await ambilIdGuru(req);

    if (!id_guru) {
      return res.status(403).json({
        message: "Akses hanya untuk guru.",
      });
    }

    const { id_materi } = req.params;

    const materi = await prisma.materi.findFirst({
      where: {
        id_materi,
        id_guru,
      },
    });

    if (!materi) {
      return res.status(404).json({
        message: "Materi tidak ditemukan.",
      });
    }

    await prisma.$transaction([
      prisma.sasaran_materi.deleteMany({
        where: { id_materi },
      }),
      prisma.materi.delete({
        where: { id_materi },
      }),
    ]);

    return res.status(200).json({
      status: "success",
      message: "Materi berhasil dihapus.",
    });
  } catch (error) {
    return errorServer(res, error, "Gagal menghapus materi.");
  }
};

// =====================================================
// 12. AMBIL DATA PENILAIAN TUGAS
// =====================================================

const AmbilPenilaianTugas = async (req, res) => {
  try {
    const id_guru = await ambilIdGuru(req);

    if (!id_guru) {
      return res.status(403).json({
        message: "Akses hanya untuk guru.",
      });
    }

    const { id_tugas } = req.params;

    const tugas = await prisma.tugas.findFirst({
      where: {
        id_tugas,
        id_guru,
      },
      include: {
        sasaran_tugas: true,
      },
    });

    if (!tugas) {
      return res.status(404).json({
        message: "Tugas tidak ditemukan.",
      });
    }

    // Ambil murid dari kelas yang menjadi sasaran tugas.
    const idKelas = tugas.sasaran_tugas
      .map((item) => item.id_kelas)
      .filter(Boolean);

    const idSiswaIndividu = tugas.sasaran_tugas
      .map((item) => item.id_siswa)
      .filter(Boolean);

    const anggota = await prisma.anggota_kelas.findMany({
      where: {
        id_kelas: {
          in: idKelas,
        },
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
      },
    });

    const siswaMap = new Map();

    anggota.forEach((item) => {
      siswaMap.set(item.pengguna.id_pengguna, item.pengguna);
    });

    // Tambahkan murid yang ditargetkan secara individu.
    if (idSiswaIndividu.length > 0) {
      const siswaIndividu = await prisma.pengguna.findMany({
        where: {
          id_pengguna: {
            in: idSiswaIndividu,
          },
        },
        select: {
          id_pengguna: true,
          nama: true,
          email: true,
          foto_profil: true,
        },
      });

      siswaIndividu.forEach((item) => {
        siswaMap.set(item.id_pengguna, item);
      });
    }

    const idSiswa = [...siswaMap.keys()];

    const pengumpulan = await prisma.pengumpulan_tugas.findMany({
      where: {
        id_tugas,
        id_siswa: {
          in: idSiswa,
        },
      },
      include: {
        penilaian: true,
        pesan_tugas: {
          include: {
            pengirim: {
              select: {
                id_pengguna: true,
                nama: true,
                foto_profil: true,
                peran: true,
              },
            },
          },
          orderBy: {
            dikirim_pada: "asc",
          },
        },
      },
    });

    const hasil = idSiswa.map((id) => {
      const siswa = siswaMap.get(id);

      const dataPengumpulan = pengumpulan.find((item) => item.id_siswa === id);

      return {
        id_siswa: siswa.id_pengguna,
        nama: siswa.nama,
        email: siswa.email,
        foto_profil: siswa.foto_profil,
        pengumpulan: dataPengumpulan || null,
      };
    });

    return res.status(200).json({
      status: "success",
      data: hasil,
    });
  } catch (error) {
    return errorServer(res, error, "Gagal mengambil penilaian tugas.");
  }
};

// =====================================================
// 13. SIMPAN PENILAIAN
// =====================================================

const SimpanPenilaian = async (req, res) => {
  try {
    const id_guru = await ambilIdGuru(req);

    if (!id_guru) {
      return res.status(403).json({
        message: "Akses hanya untuk guru.",
      });
    }

    const { id_pengumpulan } = req.params;
    const { nilai, umpan_balik } = req.body;

    const angka = Number(nilai);

    if (
      nilai === undefined ||
      !Number.isFinite(angka) ||
      angka < 0 ||
      angka > 100
    ) {
      return res.status(400).json({
        message: "Nilai harus berupa angka antara 0 sampai 100.",
      });
    }

    if (
      umpan_balik !== undefined &&
      umpan_balik !== null &&
      typeof umpan_balik !== "string"
    ) {
      return res.status(400).json({
        message: "Umpan balik harus berupa teks.",
      });
    }

    const pengumpulan = await prisma.pengumpulan_tugas.findFirst({
      where: {
        id_pengumpulan,
        tugas: {
          id_guru,
        },
      },
    });

    if (!pengumpulan) {
      return res.status(404).json({
        message: "Pengumpulan tugas tidak ditemukan.",
      });
    }

    const data = await prisma.penilaian.upsert({
      where: {
        id_pengumpulan,
      },
      update: {
        nilai: angka,
        umpan_balik: umpan_balik?.trim() || null,
        dinilai_pada: new Date(),
      },
      create: {
        id_penilaian: randomUUID(),
        id_pengumpulan,
        id_guru,
        nilai: angka,
        umpan_balik: umpan_balik?.trim() || null,
      },
    });

    return res.status(200).json({
      status: "success",
      message: "Penilaian berhasil disimpan.",
      data,
    });
  } catch (error) {
    return errorServer(res, error, "Gagal menyimpan penilaian.");
  }
};

// =====================================================
// 14. KIRIM PESAN
// =====================================================

const KirimPesanTugas = async (req, res) => {
  try {
    const id_pengguna = req.user?.id_pengguna;
    const { id_pengumpulan } = req.params;
    const { pesan } = req.body;

    if (!id_pengguna) {
      return res.status(401).json({
        message: "Silakan login kembali.",
      });
    }

    if (!pesan || typeof pesan !== "string" || !pesan.trim()) {
      return res.status(400).json({
        message: "Pesan tidak boleh kosong.",
      });
    }

    const pengumpulan = await prisma.pengumpulan_tugas.findUnique({
      where: {
        id_pengumpulan,
      },
      include: {
        tugas: {
          include: {
            sasaran_tugas: true,
          },
        },
      },
    });

    if (!pengumpulan) {
      return res.status(404).json({
        message: "Pengumpulan tugas tidak ditemukan.",
      });
    }

    const id_guru = pengumpulan.tugas.id_guru;
    const id_siswa = pengumpulan.id_siswa;

    // Hanya guru pemilik tugas atau murid pemilik pengumpulan.
    const bolehMengirim = id_pengguna === id_guru || id_pengguna === id_siswa;

    if (!bolehMengirim) {
      return res.status(403).json({
        message: "Anda tidak memiliki akses ke percakapan ini.",
      });
    }

    const data = await prisma.pesan_tugas.create({
      data: {
        id_pesan: randomUUID(),
        id_pengumpulan,
        id_pengirim: id_pengguna,
        isi_pesan: pesan.trim(),
      },
      include: {
        pengirim: {
          select: {
            id_pengguna: true,
            nama: true,
            foto_profil: true,
            peran: true,
          },
        },
      },
    });

    return res.status(201).json({
      status: "success",
      message: "Pesan berhasil dikirim.",
      data,
    });
  } catch (error) {
    return errorServer(res, error, "Gagal mengirim pesan.");
  }
};

// =====================================================
// 15. AMBIL PESAN
// =====================================================

const AmbilPesanTugas = async (req, res) => {
  try {
    const id_pengguna = req.user?.id_pengguna;
    const { id_pengumpulan } = req.params;

    if (!id_pengguna) {
      return res.status(401).json({
        message: "Silakan login kembali.",
      });
    }

    const pengumpulan = await prisma.pengumpulan_tugas.findUnique({
      where: { id_pengumpulan },
      include: {
        tugas: true,
      },
    });

    if (!pengumpulan) {
      return res.status(404).json({
        message: "Pengumpulan tugas tidak ditemukan.",
      });
    }

    if (
      id_pengguna !== pengumpulan.id_siswa &&
      id_pengguna !== pengumpulan.tugas.id_guru
    ) {
      return res.status(403).json({
        message: "Anda tidak memiliki akses ke pesan ini.",
      });
    }

    const data = await prisma.pesan_tugas.findMany({
      where: {
        id_pengumpulan,
      },
      include: {
        pengirim: {
          select: {
            id_pengguna: true,
            nama: true,
            foto_profil: true,
            peran: true,
          },
        },
      },
      orderBy: {
        dikirim_pada: "asc",
      },
    });

    return res.status(200).json({
      status: "success",
      data,
    });
  } catch (error) {
    return errorServer(res, error, "Gagal mengambil pesan.");
  }
};
// =====================================================
// HAPUS MURID DARI KELAS
// =====================================================

const HapusMuridKelas = async (req, res) => {
  try {
    const id_guru = await ambilIdGuru(req);

    if (!id_guru) {
      return res.status(403).json({
        message: "Akses hanya untuk guru.",
      });
    }

    const { id_kelas, id_anggota } = req.params;

    if (!id_kelas || !id_anggota) {
      return res.status(400).json({
        message: "ID kelas dan ID anggota wajib diberikan.",
      });
    }

    // Pastikan kelas adalah milik guru yang sedang login
    const kelas = await cekKepemilikanKelas(id_kelas, id_guru);

    if (!kelas) {
      return res.status(404).json({
        message: "Kelas tidak ditemukan atau bukan milik Anda.",
      });
    }

    // Pastikan murid tersebut memang terdaftar di kelas ini
    const anggota = await prisma.anggota_kelas.findFirst({
      where: {
        id_anggota,
        id_kelas,
      },
    });

    if (!anggota) {
      return res.status(404).json({
        message: "Data murid tidak ditemukan di kelas ini.",
      });
    }

    await prisma.anggota_kelas.delete({
      where: {
        id_anggota,
      },
    });

    return res.status(200).json({
      status: "success",
      message: "Murid berhasil dihapus dari kelas.",
    });
  } catch (error) {
    return errorServer(res, error, "Gagal menghapus murid dari kelas.");
  }
};
// =====================================================
// EXPORT
// =====================================================

module.exports = {
  BuatKelas,
  AmbilKelasGuru,
  EditKelas,

  AmbilMuridKelas,
  HapusMuridKelas,
  AmbilTugasKelas,
  BuatTugas,
  EditTugas,
  HapusTugas,

  AmbilMateriKelas,
  EditMateri,
  HapusMateri,

  AmbilPenilaianTugas,
  SimpanPenilaian,

  KirimPesanTugas,
  AmbilPesanTugas,
};
