const { randomUUID } = require("crypto");
const prisma = require("../config/prisma.config");
const cloudinary = require("../config/Cloudinary.config");
const { hapusBanyakFileCloudinary } = require("./HapusFileCloudinary");

// ==========================================
// KONFIGURASI
// ==========================================

const JENIS_TUGAS = [
  "Kuis",
  "Esai",
  "Jawaban Teks",
  "Berkas",
];

const FORMAT_FILE_DIIZINKAN = [
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "doc",
  "docx",
];

const MAKSIMAL_FILE = 5;
const MAKSIMAL_UKURAN = 10 * 1024 * 1024;

// ==========================================
// HELPER
// ==========================================

const ambilIdentitasGuru = async (req) => {
  const id_pengguna = req.user?.id_pengguna;

  if (!id_pengguna) {
    return {
      error: {
        status: 401,
        message: "Silakan login kembali.",
      },
    };
  }

  const pengguna = await prisma.pengguna.findUnique({
    where: { id_pengguna },
    select: { peran: true },
  });

  if (!pengguna) {
    return { error: { status: 401, message: "Pengguna tidak ditemukan." } };
  }

  if (pengguna.peran !== "GURU") {
    return {
      error: {
        status: 403,
        message: "Hanya guru yang dapat mengelola tugas.",
      },
    };
  }

  return { id_pengguna };
};

const validasiLink = (link) => {
  if (!link) return true;

  try {
    const url = new URL(link);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
};

const validasiPenerima = (penerima) => {
  if (!Array.isArray(penerima) || penerima.length === 0) {
    return null;
  }

  if (penerima.some((id) => typeof id !== "string" || !id.trim())) {
    return null;
  }

  return [...new Set(penerima.map((id) => id.trim()))];
};

// Memastikan kelas dimiliki guru
const cekKepemilikanKelas = async (id_pengguna, idKelas) => {
  const kelas = await prisma.kelas.findMany({
    where: {
      id_guru: id_pengguna,
      id_kelas: {
        in: idKelas,
      },
    },
    select: {
      id_kelas: true,
      nama_kelas: true,
    },
  });

  return kelas.length === idKelas.length;
};

// Memeriksa file baru dari Cloudinary
const verifikasiFile = async (daftarFile) => {
  if (!Array.isArray(daftarFile)) {
    throw new Error("Format file tugas harus berupa array.");
  }

  const hasil = [];

  for (const file of daftarFile) {
    if (
      !file ||
      typeof file.public_id !== "string" ||
      !file.public_id.trim()
    ) {
      throw new Error("Public ID file tidak valid.");
    }

    if (!["image", "raw"].includes(file.resource_type)) {
      throw new Error("Tipe resource file tidak valid.");
    }

    if (
      typeof file.nama_file !== "string" ||
      !file.nama_file.trim()
    ) {
      throw new Error("Nama file tidak valid.");
    }

    const nama_file = file.nama_file.trim();

    if (nama_file.length > 255) {
      throw new Error("Nama file maksimal 255 karakter.");
    }

    let dataCloudinary;

    try {
      dataCloudinary = await cloudinary.api.resource(
        file.public_id.trim(),
        {
          resource_type: file.resource_type,
          type: "upload",
        }
      );
    } catch {
      throw new Error(
        "File tidak ditemukan atau tidak valid di Cloudinary."
      );
    }

    const format = dataCloudinary.format?.toLowerCase();

    if (!FORMAT_FILE_DIIZINKAN.includes(format)) {
      throw new Error(
        `Format file ${format || "tidak diketahui"} tidak diizinkan.`
      );
    }

    if (dataCloudinary.bytes > MAKSIMAL_UKURAN) {
      throw new Error(
        `${nama_file} melebihi batas ukuran 10 MB.`
      );
    }

    if (!dataCloudinary.secure_url) {
      throw new Error("URL file Cloudinary tidak tersedia.");
    }

    hasil.push({
      nama_file,
      alamat_file: dataCloudinary.secure_url,
      jenis_file: format,
      ukuran_file: dataCloudinary.bytes,
    });
  }

  return hasil;
};

const includeTugas = {
  file_tugas: true,
  link_kuis: true,
  sasaran_tugas: {
    include: {
      kelas: {
        select: {
          id_kelas: true,
          nama_kelas: true,
          deskripsi: true,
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
};

// ==========================================
// 1. BUAT TUGAS (SESUAI KELAS DARI PARAMS)
// ==========================================

const BuatTugas = async (req, res) => {
  try {
    const identitas = await ambilIdentitasGuru(req);

    if (identitas.error) {
      return res.status(identitas.error.status).json({
        message: identitas.error.message,
      });
    }

    const { id_pengguna } = identitas;

    const {
      judul,
      deskripsi,
      jenis_tugas,
      link_kuis,
      file_tugas = [],
      tenggat_waktu,
      penerima,
      id_kelas,
    } = req.body;

    if (
      typeof judul !== "string" ||
      !judul.trim() ||
      judul.trim().length > 150
    ) {
      return res.status(400).json({
        message: "Judul wajib diisi dan maksimal 150 karakter.",
      });
    }

    if (typeof deskripsi !== "string" || !deskripsi.trim()) {
      return res.status(400).json({
        message: "Deskripsi tugas wajib diisi.",
      });
    }

    if (!JENIS_TUGAS.includes(jenis_tugas)) {
      return res.status(400).json({
        message: "Jenis tugas tidak valid.",
        jenis_yang_diizinkan: JENIS_TUGAS,
      });
    }

    const link = typeof link_kuis === "string" ? link_kuis.trim() : "";

    if (link.length > 1000 || !validasiLink(link)) {
      return res.status(400).json({
        message: "Format link tidak valid atau terlalu panjang.",
      });
    }

    if (jenis_tugas === "Esai" && !link) {
      return res.status(400).json({
        message: "Link wajib diisi untuk tugas Esai.",
      });
    }

    // Mendukung penerima array atau id_kelas tunggal dari useParams
    const targetPenerima = penerima ?? (id_kelas ? [id_kelas] : []);
    const idKelasList = validasiPenerima(targetPenerima);

    if (!idKelasList) {
      return res.status(400).json({
        message: "ID kelas tujuan tidak valid.",
      });
    }

    const kelasValid = await cekKepemilikanKelas(id_pengguna, idKelasList);

    if (!kelasValid) {
      return res.status(403).json({
        message: "Kelas tidak ditemukan atau bukan milik Anda.",
      });
    }

    let tenggat = null;

    if (tenggat_waktu) {
      tenggat = new Date(tenggat_waktu);

      if (Number.isNaN(tenggat.getTime()) || tenggat <= new Date()) {
        return res.status(400).json({
          message: "Tenggat harus berupa tanggal di masa depan.",
        });
      }
    }

    if (!Array.isArray(file_tugas) || file_tugas.length > MAKSIMAL_FILE) {
      return res.status(400).json({
        message: "Maksimal 5 file lampiran.",
      });
    }

    const fileTerverifikasi = await verifikasiFile(file_tugas);

    const tugasBaru = await prisma.tugas.create({
      data: {
        id_tugas: randomUUID(),
        id_guru: id_pengguna,
        judul: judul.trim(),
        deskripsi: deskripsi.trim(),
        jenis_tugas,
        tenggat_waktu: tenggat,
        dibuat_pada: new Date(),

        ...(link && {
          link_kuis: {
            create: {
              url_kuis: link,
            },
          },
        }),

        ...(fileTerverifikasi.length > 0 && {
          file_tugas: {
            create: fileTerverifikasi,
          },
        }),

        sasaran_tugas: {
          create: idKelasList.map((kelasId) => ({
            id_sasaran: randomUUID(),
            id_kelas: kelasId,
          })),
        },
      },
      include: includeTugas,
    });

    return res.status(201).json({
      message: "Tugas berhasil dibuat.",
      data: tugasBaru,
    });
  } catch (error) {
    console.error("ERROR BUAT TUGAS:", error);

    return res.status(500).json({
      message: error.message || "Gagal membuat tugas.",
    });
  }
};

// ==========================================
// 2. EDIT TUGAS
// ==========================================

const EditTugas = async (req, res) => {
  try {
    const identitas = await ambilIdentitasGuru(req);

    if (identitas.error) {
      return res.status(identitas.error.status).json({
        message: identitas.error.message,
      });
    }

    const { id_pengguna } = identitas;
    const { id_tugas } = req.params;

    if (!id_tugas) {
      return res.status(400).json({
        message: "ID tugas wajib diberikan.",
      });
    }

    const tugasLama = await prisma.tugas.findFirst({
      where: {
        id_tugas,
        id_guru: id_pengguna,
      },
      include: includeTugas,
    });

    if (!tugasLama) {
      return res.status(404).json({
        message: "Tugas tidak ditemukan atau bukan milik Anda.",
      });
    }

    const {
      judul,
      deskripsi,
      jenis_tugas,
      link_kuis,
      tenggat_waktu,
      file_tugas,
      hapus_file = [],
    } = req.body;

    const sudahDigunakan =
      (tugasLama._count?.pengumpulan_tugas || 0) > 0 ||
      (tugasLama._count?.percobaan_kuis || 0) > 0;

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
    }

    if (deskripsi !== undefined) {
      if (typeof deskripsi !== "string" || !deskripsi.trim()) {
        return res.status(400).json({
          message: "Deskripsi tidak boleh kosong.",
        });
      }
    }

    const jenisBaru =
      !sudahDigunakan && jenis_tugas !== undefined
        ? jenis_tugas
        : tugasLama.jenis_tugas;

    if (!JENIS_TUGAS.includes(jenisBaru)) {
      return res.status(400).json({
        message: "Jenis tugas tidak valid.",
      });
    }

    let linkBaru = tugasLama.link_kuis?.url_kuis ?? "";

    if (!sudahDigunakan && link_kuis !== undefined) {
      if (typeof link_kuis !== "string") {
        return res.status(400).json({
          message: "Link harus berupa teks.",
        });
      }

      linkBaru = link_kuis.trim();

      if (linkBaru.length > 1000 || !validasiLink(linkBaru)) {
        return res.status(400).json({
          message: "Format link tidak valid.",
        });
      }
    }

    if (jenisBaru === "Esai" && !linkBaru) {
      return res.status(400).json({
        message: "Link wajib diisi untuk tugas Esai.",
      });
    }

    let tenggatBaru = tugasLama.tenggat_waktu;

    if (tenggat_waktu !== undefined) {
      if (tenggat_waktu === null || tenggat_waktu === "") {
        tenggatBaru = null;
      } else {
        tenggatBaru = new Date(tenggat_waktu);

        if (Number.isNaN(tenggatBaru.getTime())) {
          return res.status(400).json({
            message: "Format tenggat waktu tidak valid.",
          });
        }
      }
    }

    const idFileHapus =
      !sudahDigunakan && Array.isArray(hapus_file)
        ? [...new Set(hapus_file)]
        : [];

    const daftarFileBaru =
      !sudahDigunakan && Array.isArray(file_tugas)
        ? file_tugas
        : [];

    const jumlahFileAkhir =
      tugasLama.file_tugas.length -
      idFileHapus.length +
      daftarFileBaru.length;

    if (jumlahFileAkhir > MAKSIMAL_FILE) {
      return res.status(400).json({
        message: "Maksimal 5 file lampiran.",
      });
    }

    const fileTerverifikasi =
      daftarFileBaru.length > 0
        ? await verifikasiFile(daftarFileBaru)
        : [];

    // Simpan daftar URL file lama yang akan dihapus dari Cloudinary setelah DB berhasil diupdate
    const urlFileDihapus =
      idFileHapus.length > 0
        ? tugasLama.file_tugas
            .filter((file) => idFileHapus.includes(file.id_file))
            .map((file) => file.alamat_file)
        : [];

    const dataUpdate = {};
    if (judul !== undefined) dataUpdate.judul = judul.trim();
    if (deskripsi !== undefined) dataUpdate.deskripsi = deskripsi.trim();
    if (!sudahDigunakan && jenis_tugas !== undefined) {
      dataUpdate.jenis_tugas = jenisBaru;
    }
    if (tenggat_waktu !== undefined) {
      dataUpdate.tenggat_waktu = tenggatBaru;
    }

    const tugasDiperbarui = await prisma.$transaction(async (tx) => {
      await tx.tugas.update({
        where: { id_tugas },
        data: dataUpdate,
      });

      if (!sudahDigunakan) {
        if (idFileHapus.length > 0) {
          await tx.file_tugas.deleteMany({
            where: {
              id_tugas,
              id_file: { in: idFileHapus },
            },
          });
        }

        if (fileTerverifikasi.length > 0) {
          await tx.file_tugas.createMany({
            data: fileTerverifikasi.map((file) => ({
              id_file: randomUUID(),
              id_tugas,
              ...file,
            })),
          });
        }

        if (link_kuis !== undefined) {
          if (linkBaru) {
            await tx.link_kuis.upsert({
              where: { id_tugas },
              create: {
                id_link_kuis: randomUUID(),
                id_tugas,
                url_kuis: linkBaru,
              },
              update: {
                url_kuis: linkBaru,
              },
            });
          } else {
            await tx.link_kuis.deleteMany({
              where: { id_tugas },
            });
          }
        }
      }

      return tx.tugas.findUnique({
        where: { id_tugas },
        include: includeTugas,
      });
    });

    // Hapus file lama dari Cloudinary setelah transaksi DB sukses
    if (urlFileDihapus.length > 0) {
      await hapusBanyakFileCloudinary(urlFileDihapus);
    }

    return res.status(200).json({
      message: "Tugas berhasil diperbarui.",
      data: tugasDiperbarui,
    });
  } catch (error) {
    console.error("ERROR EDIT TUGAS:", error);

    return res.status(500).json({
      message: error.message || "Gagal memperbarui tugas.",
    });
  }
};

// ==========================================
// 3. AMBIL TUGAS GURU (FILTER BY ID_KELAS)
// ==========================================

const AmbilTugas = async (req, res) => {
  try {
    const identitas = await ambilIdentitasGuru(req);

    if (identitas.error) {
      return res.status(identitas.error.status).json({
        message: identitas.error.message,
      });
    }

    const { id_pengguna } = identitas;
    const { id_kelas } = req.query;

    if (id_kelas) {
      const kelasValid = await cekKepemilikanKelas(id_pengguna, [id_kelas]);
      if (!kelasValid) {
        return res.status(403).json({
          message: "Anda tidak memiliki akses ke kelas ini.",
        });
      }
    }

    const daftarTugas = await prisma.tugas.findMany({
      where: {
        id_guru: id_pengguna,
        ...(id_kelas && {
          sasaran_tugas: {
            some: {
              id_kelas,
            },
          },
        }),
      },
      include: includeTugas,
      orderBy: {
        dibuat_pada: "desc",
      },
    });

    return res.status(200).json({
      message: "Berhasil mengambil tugas.",
      jumlah: daftarTugas.length,
      data: daftarTugas,
    });
  } catch (error) {
    console.error("ERROR AMBIL TUGAS:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat mengambil tugas.",
    });
  }
};

// ==========================================
// 4. HAPUS TUGAS SESUAI SASARAN KELAS
// ==========================================

const HapusTugas = async (req, res) => {
  try {
    const identitas = await ambilIdentitasGuru(req);

    if (identitas.error) {
      return res.status(identitas.error.status).json({
        message: identitas.error.message,
      });
    }

    const { id_pengguna } = identitas;
    const { id_tugas } = req.params;
    const id_kelas = req.query.id_kelas || req.body?.id_kelas;

    if (!id_tugas || !id_kelas) {
      return res.status(400).json({
        message: "ID tugas dan ID kelas wajib diberikan.",
      });
    }

    const tugas = await prisma.tugas.findFirst({
      where: {
        id_tugas,
        id_guru: id_pengguna,
      },
      include: {
        sasaran_tugas: true,
        file_tugas: true,
        _count: {
          select: {
            pengumpulan_tugas: true,
            percobaan_kuis: true,
          },
        },
      },
    });

    if (!tugas) {
      return res.status(404).json({
        message: "Tugas tidak ditemukan atau bukan milik Anda.",
      });
    }

    const sasaranKelasIni = tugas.sasaran_tugas.find(
      (item) => item.id_kelas === id_kelas
    );

    if (!sasaranKelasIni) {
      return res.status(404).json({
        message: "Tugas tidak terdaftar pada kelas ini.",
      });
    }

    // Cek apakah sudah ada siswa di kelas ini yang mengumpulkan tugas
    const pengumpulanKelasIni = await prisma.pengumpulan_tugas.count({
      where: {
        id_tugas,
        pengguna: {
          anggota_kelas: {
            some: { id_kelas },
          },
        },
      },
    });

    if (pengumpulanKelasIni > 0) {
      return res.status(409).json({
        message:
          "Tugas tidak dapat dihapus karena sudah ada murid di kelas ini yang mengumpulkan.",
      });
    }

    let tugasIndukDihapus = false;

    await prisma.$transaction(async (tx) => {
      // 1. Hapus sasaran tugas khusus untuk kelas ini
      await tx.sasaran_tugas.delete({
        where: {
          id_sasaran: sasaranKelasIni.id_sasaran,
        },
      });

      // 2. Cek apakah masih ada sasaran kelas lain untuk tugas ini
      const sisaSasaran = await tx.sasaran_tugas.count({
        where: { id_tugas },
      });

      // 3. Jika tidak ada kelas lain dan belum ada pengumpulan, hapus tugas induk
      if (
        sisaSasaran === 0 &&
        tugas._count.pengumpulan_tugas === 0 &&
        tugas._count.percobaan_kuis === 0
      ) {
        await tx.paket_soal.deleteMany({
          where: { id_tugas },
        });

        await tx.tugas.delete({
          where: { id_tugas },
        });

        tugasIndukDihapus = true;
      }
    });

    // Hapus file lampiran tugas di Cloudinary jika tugas induk ikut terhapus
    if (tugasIndukDihapus && tugas.file_tugas.length > 0) {
      await hapusBanyakFileCloudinary(
        tugas.file_tugas.map((file) => file.alamat_file)
      );
    }

    return res.status(200).json({
      message: "Tugas berhasil dihapus dari kelas ini.",
    });
  } catch (error) {
    console.error("ERROR HAPUS TUGAS:", error);

    return res.status(500).json({
      message: error.message || "Gagal menghapus tugas.",
    });
  }
};

// ==========================================
// 5. AMBIL DATA PENILAIAN TUGAS PER KELAS
// ==========================================

const AmbilPenilaianTugas = async (req, res) => {
  try {
    const identitas = await ambilIdentitasGuru(req);

    if (identitas.error) {
      return res.status(identitas.error.status).json({
        message: identitas.error.message,
      });
    }

    const { id_pengguna } = identitas;
    const { id_tugas } = req.params;
    const { id_kelas } = req.query;

    if (!id_tugas || !id_kelas) {
      return res.status(400).json({
        message: "ID tugas dan ID kelas wajib diberikan.",
      });
    }

    const tugas = await prisma.tugas.findFirst({
      where: {
        id_tugas,
        id_guru: id_pengguna,
        sasaran_tugas: {
          some: { id_kelas },
        },
      },
      select: {
        id_tugas: true,
        judul: true,
        deskripsi: true,
        jenis_tugas: true,
        tenggat_waktu: true,
      },
    });

    if (!tugas) {
      return res.status(404).json({
        message: "Tugas tidak ditemukan pada kelas ini.",
      });
    }

    // Ambil HANYA murid yang sudah bergabung ke kelas (anggota_kelas)
    const anggotaKelas = await prisma.anggota_kelas.findMany({
      where: {
        id_kelas,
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
      orderBy: {
        pengguna: {
          nama: "asc",
        },
      },
    });

    const idSiswaDiKelas = anggotaKelas.map((item) => item.id_siswa);

    // Ambil pengumpulan tugas khusus murid yang ada di kelas ini
    const daftarPengumpulan = await prisma.pengumpulan_tugas.findMany({
      where: {
        id_tugas,
        id_siswa: {
          in: idSiswaDiKelas,
        },
      },
      include: {
        penilaian: true,
      },
    });

    const mapPengumpulan = new Map(
      daftarPengumpulan.map((item) => [item.id_siswa, item])
    );

    const sudahDinilai = [];
    const sudahMengumpulkan = [];
    const belumMengumpulkan = [];

    for (const anggota of anggotaKelas) {
      const siswa = anggota.pengguna;
      const pengumpulan = mapPengumpulan.get(anggota.id_siswa) || null;

      const dataMurid = {
        id_siswa: siswa.id_pengguna,
        nama: siswa.nama,
        email: siswa.email,
        foto_profil: siswa.foto_profil,
        bergabung_pada: anggota.bergabung_pada,
        pengumpulan: pengumpulan
          ? {
              ...pengumpulan,
              penilaian: pengumpulan.penilaian
                ? {
                    ...pengumpulan.penilaian,
                    nilai: Number(pengumpulan.penilaian.nilai),
                  }
                : null,
            }
          : null,
      };

      if (pengumpulan && pengumpulan.penilaian) {
        sudahDinilai.push(dataMurid);
      } else if (pengumpulan) {
        sudahMengumpulkan.push(dataMurid);
      } else {
        belumMengumpulkan.push(dataMurid);
      }
    }

    return res.status(200).json({
      message: "Berhasil mengambil data penilaian.",
      tugas,
      ringkasan: {
        total_murid: anggotaKelas.length,
        sudah_dinilai: sudahDinilai.length,
        sudah_mengumpulkan: sudahMengumpulkan.length,
        belum_mengumpulkan: belumMengumpulkan.length,
      },
      sudah_dinilai: sudahDinilai,
      sudah_mengumpulkan: sudahMengumpulkan,
      belum_mengumpulkan: belumMengumpulkan,
    });
  } catch (error) {
    console.error("ERROR AMBIL PENILAIAN:", error);

    return res.status(500).json({
      message: "Gagal mengambil data penilaian tugas.",
    });
  }
};

// ==========================================
// 6. SIMPAN / UPDATE PENILAIAN MURID
// ==========================================

const SimpanPenilaian = async (req, res) => {
  try {
    const identitas = await ambilIdentitasGuru(req);

    if (identitas.error) {
      return res.status(identitas.error.status).json({
        message: identitas.error.message,
      });
    }

    const { id_pengguna } = identitas;
    const { id_pengumpulan } = req.params;
    const { nilai, umpan_balik } = req.body;

    if (!id_pengumpulan) {
      return res.status(400).json({
        message: "ID pengumpulan wajib diberikan.",
      });
    }

    const angkaNilai = Number(nilai);

    if (
      nilai === undefined ||
      nilai === null ||
      nilai === "" ||
      Number.isNaN(angkaNilai) ||
      angkaNilai < 0 ||
      angkaNilai > 100
    ) {
      return res.status(400).json({
        message: "Nilai wajib diisi antara 0 sampai 100.",
      });
    }

    const pengumpulan = await prisma.pengumpulan_tugas.findFirst({
      where: {
        id_pengumpulan,
        tugas: {
          id_guru: id_pengguna,
        },
      },
    });

    if (!pengumpulan) {
      return res.status(404).json({
        message: "Data pengumpulan tidak ditemukan atau bukan milik Anda.",
      });
    }

    const hasilPenilaian = await prisma.$transaction(async (tx) => {
      const penilaian = await tx.penilaian.upsert({
        where: {
          id_pengumpulan,
        },
        create: {
          id_penilaian: randomUUID(),
          id_pengumpulan,
          id_guru: id_pengguna,
          nilai: angkaNilai,
          umpan_balik: umpan_balik?.trim() || null,
          dinilai_pada: new Date(),
        },
        update: {
          id_guru: id_pengguna,
          nilai: angkaNilai,
          umpan_balik: umpan_balik?.trim() || null,
          dinilai_pada: new Date(),
        },
      });

      await tx.pengumpulan_tugas.update({
        where: { id_pengumpulan },
        data: { status: "DINILAI" },
      });

      return penilaian;
    });

    return res.status(200).json({
      message: "Penilaian berhasil disimpan.",
      data: {
        ...hasilPenilaian,
        nilai: Number(hasilPenilaian.nilai),
      },
    });
  } catch (error) {
    console.error("ERROR SIMPAN PENILAIAN:", error);

    return res.status(500).json({
      message: "Gagal menyimpan penilaian.",
    });
  }
};

// ==========================================
// HELPER FORMAT & PARSE PESAN REPLY
// ==========================================

const parseIsiPesan = (rawIsiPesan) => {
  if (typeof rawIsiPesan !== "string") {
    return { text: "", reply: null };
  }

  try {
    if (rawIsiPesan.startsWith("{") && rawIsiPesan.endsWith("}")) {
      const parsed = JSON.parse(rawIsiPesan);
      if (parsed && typeof parsed.text === "string") {
        return {
          text: parsed.text,
          reply: parsed.replyTo || null,
        };
      }
    }
  } catch {
    // Jika bukan JSON valid, kembalikan sebagai teks biasa
  }

  return {
    text: rawIsiPesan,
    reply: null,
  };
};

// ==========================================
// 7. AMBIL CHAT TUGAS GRUP PER KELAS (GURU)
// ==========================================

const AmbilChatTugas = async (req, res) => {
  try {
    const identitas = await ambilIdentitasGuru(req);

    if (identitas.error) {
      return res.status(identitas.error.status).json({
        message: identitas.error.message,
      });
    }

    const { id_pengguna } = identitas;
    const { id_tugas } = req.params;
    const { id_kelas } = req.query;

    if (!id_tugas) {
      return res.status(400).json({
        message: "ID tugas wajib diberikan.",
      });
    }

    // Pastikan tugas milik guru yang sedang login (dan sesuai kelas jika dikirim)
    const tugas = await prisma.tugas.findFirst({
      where: {
        id_tugas,
        id_guru: id_pengguna,
        ...(id_kelas && {
          sasaran_tugas: {
            some: { id_kelas },
          },
        }),
      },
      select: {
        id_tugas: true,
        judul: true,
      },
    });

    if (!tugas) {
      return res.status(404).json({
        message: "Tugas tidak ditemukan atau bukan milik Anda.",
      });
    }

    // Ambil seluruh pesan grup pada tugas ini (dari murid di kelas terkait & guru)
    const daftarPesan = await prisma.pesan_tugas.findMany({
      where: {
        pengumpulan: {
          id_tugas,
          ...(id_kelas && {
            OR: [
              { id_siswa: id_pengguna },
              {
                pengguna: {
                  anggota_kelas: {
                    some: { id_kelas },
                  },
                },
              },
            ],
          }),
        },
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

    const pesanFormatted = daftarPesan.map((pesan) => {
      const { text, reply } = parseIsiPesan(pesan.isi_pesan);

      return {
        id_pesan: pesan.id_pesan,
        id_pengumpulan: pesan.id_pengumpulan,
        id_pengirim: pesan.id_pengirim,
        pengirim: {
          id_pengguna: pesan.pengirim?.id_pengguna || pesan.id_pengirim,
          nama: pesan.pengirim?.nama || "Pengguna",
          foto_profil: pesan.pengirim?.foto_profil || null,
          peran: pesan.pengirim?.peran || "MURID",
        },
        isi_pesan: text,
        reply,
        dikirim_pada: pesan.dikirim_pada,
      };
    });

    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil percakapan grup tugas.",
      tugas,
      data: pesanFormatted,
    });
  } catch (error) {
    console.error("ERROR AMBIL CHAT TUGAS:", error);

    return res.status(500).json({
      message: "Gagal mengambil chat tugas.",
    });
  }
};

// ==========================================
// 8. KIRIM PESAN CHAT TUGAS GRUP (GURU + REPLY)
// ==========================================

const KirimPesanTugas = async (req, res) => {
  try {
    const identitas = await ambilIdentitasGuru(req);

    if (identitas.error) {
      return res.status(identitas.error.status).json({
        message: identitas.error.message,
      });
    }

    const { id_pengguna } = identitas;
    const { id_tugas } = req.params;
    const { isi_pesan, id_kelas, reply } = req.body;

    if (!id_tugas) {
      return res.status(400).json({
        message: "ID tugas wajib diberikan.",
      });
    }

    if (typeof isi_pesan !== "string" || !isi_pesan.trim()) {
      return res.status(400).json({
        message: "Isi pesan tidak boleh kosong.",
      });
    }

    if (isi_pesan.trim().length > 5000) {
      return res.status(400).json({
        message: "Pesan maksimal 5.000 karakter.",
      });
    }

    // Pastikan tugas milik guru
    const tugas = await prisma.tugas.findFirst({
      where: {
        id_tugas,
        id_guru: id_pengguna,
        ...(id_kelas && {
          sasaran_tugas: {
            some: { id_kelas },
          },
        }),
      },
      select: {
        id_tugas: true,
      },
    });

    if (!tugas) {
      return res.status(404).json({
        message: "Tugas tidak ditemukan atau bukan milik Anda.",
      });
    }

    // Cari anchor pengumpulan_tugas yang sudah ada pada tugas/kelas ini,
    // atau buat jangkar baru agar guru tetap bisa chat meski belum ada murid yang mengumpulkan
    let pengumpulan = await prisma.pengumpulan_tugas.findFirst({
      where: {
        id_tugas,
        ...(id_kelas
          ? {
              OR: [
                { id_siswa: id_pengguna },
                {
                  pengguna: {
                    anggota_kelas: {
                      some: { id_kelas },
                    },
                  },
                },
              ],
            }
          : {}),
      },
    });

    if (!pengumpulan) {
      pengumpulan = await prisma.pengumpulan_tugas.create({
        data: {
          id_pengumpulan: randomUUID(),
          id_tugas,
          id_siswa: id_pengguna,
          status: "CHAT_GURU",
          jawaban_teks: null,
          alamat_file: null,
          dikumpulkan_pada: null,
        },
      });
    }

    // Susun payload pesan (simpan metadata reply dalam JSON jika membalas pesan)
    const teksBersih = isi_pesan.trim();
    let formatPesan = teksBersih;

    if (reply && typeof reply.id_pesan === "string" && reply.id_pesan.trim()) {
      formatPesan = JSON.stringify({
        text: teksBersih,
        replyTo: {
          id_pesan: reply.id_pesan.trim(),
          pengirim:
            typeof reply.pengirim === "string" && reply.pengirim.trim()
              ? reply.pengirim.trim()
              : "Pengguna",
          text: typeof reply.text === "string" ? reply.text : "",
        },
      });
    }

    const pesanBaru = await prisma.pesan_tugas.create({
      data: {
        id_pesan: randomUUID(),
        id_pengumpulan: pengumpulan.id_pengumpulan,
        id_pengirim: id_pengguna,
        isi_pesan: formatPesan,
        dikirim_pada: new Date(),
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
      data: {
        id_pesan: pesanBaru.id_pesan,
        id_pengumpulan: pesanBaru.id_pengumpulan,
        id_pengirim: pesanBaru.id_pengirim,
        pengirim: {
          id_pengguna: pesanBaru.pengirim?.id_pengguna || id_pengguna,
          nama: pesanBaru.pengirim?.nama || "Guru",
          foto_profil: pesanBaru.pengirim?.foto_profil || null,
          peran: pesanBaru.pengirim?.peran || "GURU",
        },
        isi_pesan: teksBersih,
        reply: reply && reply.id_pesan ? reply : null,
        dikirim_pada: pesanBaru.dikirim_pada,
      },
    });
  } catch (error) {
    console.error("ERROR KIRIM PESAN TUGAS:", error);

    return res.status(500).json({
      message: "Gagal mengirim pesan.",
    });
  }
};

// ==========================================
// 9. HAPUS PESAN CHAT TUGAS (GURU)
// ==========================================

const HapusPesanTugas = async (req, res) => {
  try {
    const identitas = await ambilIdentitasGuru(req);

    if (identitas.error) {
      return res.status(identitas.error.status).json({
        message: identitas.error.message,
      });
    }

    const { id_pengguna } = identitas;
    const { id_tugas, id_pesan } = req.params;

    if (!id_tugas || !id_pesan) {
      return res.status(400).json({
        message: "ID tugas dan ID pesan wajib diberikan.",
      });
    }

    // Pastikan pesan ada dan berada di bawah tugas milik guru ini
    const pesan = await prisma.pesan_tugas.findUnique({
      where: { id_pesan },
      include: {
        pengumpulan: {
          include: {
            tugas: {
              select: {
                id_tugas: true,
                id_guru: true,
              },
            },
          },
        },
      },
    });

    if (!pesan || pesan.pengumpulan?.id_tugas !== id_tugas) {
      return res.status(404).json({
        message: "Pesan tidak ditemukan.",
      });
    }

    if (pesan.pengumpulan?.tugas?.id_guru !== id_pengguna) {
      return res.status(403).json({
        message: "Anda tidak memiliki izin untuk menghapus pesan ini.",
      });
    }

    await prisma.pesan_tugas.delete({
      where: { id_pesan },
    });

    return res.status(200).json({
      status: "success",
      message: "Pesan berhasil dihapus.",
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Pesan sudah dihapus atau tidak ditemukan.",
      });
    }

    console.error("ERROR HAPUS PESAN TUGAS:", error);

    return res.status(500).json({
      message: "Gagal menghapus pesan.",
    });
  }
};

module.exports = {
  BuatTugas,
  EditTugas,
  AmbilTugas,
  HapusTugas,
  AmbilPenilaianTugas,
  SimpanPenilaian,
  AmbilChatTugas,
  KirimPesanTugas,
  HapusPesanTugas,
};