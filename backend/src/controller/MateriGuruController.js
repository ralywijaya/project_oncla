const { randomUUID } = require("crypto");
const prisma = require("../config/prisma.config");
const cloudinary = require("../config/Cloudinary.config");
const { hapusFileCloudinary } = require("./HapusFileCloudinary");

// ==========================================
// KONFIGURASI
// ==========================================

const FORMAT_FILE_DIIZINKAN = [
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "doc",
  "docx",
  "ppt",
  "pptx",
  "xls",
  "xlsx",
];

const MAKSIMAL_UKURAN = 10 * 1024 * 1024; // 10 MB

// ==========================================
// HELPER
// ==========================================

const ambilIdentitasGuru = async (req) => {
  const id_pengguna = req.user?.id_pengguna;

  if (!id_pengguna) {
    return {
      error: {
        status: 401,
        message: "Pengguna tidak teridentifikasi. Silakan login kembali.",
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
        message: "Hanya guru yang dapat mengelola materi.",
      },
    };
  }

  return { id_pengguna };
};

// Memastikan kelas ada dan dibuat oleh guru yang sedang login
const cekKepemilikanKelas = async (id_pengguna, id_kelas) => {
  if (!id_kelas || typeof id_kelas !== "string") {
    return null;
  }

  return prisma.kelas.findFirst({
    where: {
      id_kelas: id_kelas.trim(),
      id_guru: id_pengguna,
    },
    select: {
      id_kelas: true,
      nama_kelas: true,
    },
  });
};

// Memverifikasi file lampiran dari Cloudinary
const verifikasiFileCloudinary = async (file) => {
  if (!file) return null;

  if (
    typeof file.public_id !== "string" ||
    !file.public_id.trim()
  ) {
    throw new Error("Public ID file tidak valid.");
  }

  if (!["image", "raw"].includes(file.resource_type)) {
    throw new Error("Tipe resource file tidak valid.");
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

  const format = (
    dataCloudinary.format ||
    file.nama_file?.split(".").pop() ||
    ""
  ).toLowerCase();

  if (!FORMAT_FILE_DIIZINKAN.includes(format)) {
    throw new Error(
      `Format file ${format || "tidak diketahui"} tidak diizinkan.`
    );
  }

  if (dataCloudinary.bytes > MAKSIMAL_UKURAN) {
    throw new Error("Ukuran file melebihi batas maksimal 10 MB.");
  }

  if (!dataCloudinary.secure_url) {
    throw new Error("URL file Cloudinary tidak tersedia.");
  }

  return {
    alamat_file: dataCloudinary.secure_url,
    jenis_file: format.slice(0, 30),
  };
};

// ==========================================
// 1. AMBIL MATERI BERDASARKAN ID_KELAS
// ==========================================

const AmbilMateri = async (req, res) => {
  try {
    const identitas = await ambilIdentitasGuru(req);

    if (identitas.error) {
      return res.status(identitas.error.status).json({
        message: identitas.error.message,
      });
    }

    const { id_pengguna } = identitas;
    const { id_kelas } = req.params;

    if (!id_kelas) {
      return res.status(400).json({
        message: "ID kelas wajib diberikan.",
      });
    }

    // Pastikan kelas dibuat oleh guru ini
    const kelasValid = await cekKepemilikanKelas(id_pengguna, id_kelas);

    if (!kelasValid) {
      return res.status(403).json({
        message: "Kelas tidak ditemukan atau bukan milik Anda.",
      });
    }

    const daftarMateri = await prisma.materi.findMany({
      where: {
        id_guru: id_pengguna,
        sasaran_materi: {
          some: {
            id_kelas,
          },
        },
      },
      orderBy: {
        dibuat_pada: "desc",
      },
    });

    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil daftar materi.",
      kelas: kelasValid,
      jumlah: daftarMateri.length,
      data: daftarMateri,
    });
  } catch (error) {
    console.error("Error AmbilMateri:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat mengambil materi.",
    });
  }
};

// ==========================================
// 2. BUAT / TAMBAH MATERI PADA KELAS
// ==========================================

const BuatMateri = async (req, res) => {
  try {
    const identitas = await ambilIdentitasGuru(req);

    if (identitas.error) {
      return res.status(identitas.error.status).json({
        message: identitas.error.message,
      });
    }

    const { id_pengguna } = identitas;
    const { id_kelas } = req.params;

    if (!id_kelas) {
      return res.status(400).json({
        message: "ID kelas wajib diberikan.",
      });
    }

    // Pastikan kelas dibuat oleh guru ini
    const kelasValid = await cekKepemilikanKelas(id_pengguna, id_kelas);

    if (!kelasValid) {
      return res.status(403).json({
        message: "Kelas tidak ditemukan atau bukan milik Anda.",
      });
    }

    const { judul, deskripsi, file_materi } = req.body;

    // Validasi judul
    if (!judul || typeof judul !== "string" || !judul.trim()) {
      return res.status(400).json({
        message: "Judul materi wajib diisi.",
      });
    }

    if (judul.trim().length > 150) {
      return res.status(400).json({
        message: "Judul materi maksimal 150 karakter.",
      });
    }

    // Validasi deskripsi
    if (!deskripsi || typeof deskripsi !== "string" || !deskripsi.trim()) {
      return res.status(400).json({
        message: "Deskripsi materi wajib diisi.",
      });
    }

    // Verifikasi file jika guru melampirkan file
    const dataFile = await verifikasiFileCloudinary(file_materi);

    // Simpan materi dan sasaran_materi dalam satu transaksi
    const materiBaru = await prisma.$transaction(async (tx) => {
      const materiCreated = await tx.materi.create({
        data: {
          id_materi: randomUUID(),
          id_guru: id_pengguna,
          judul: judul.trim(),
          deskripsi: deskripsi.trim(),
          alamat_file: dataFile?.alamat_file || null,
          jenis_file: dataFile?.jenis_file || null,
          dibuat_pada: new Date(),
        },
      });

      await tx.sasaran_materi.create({
        data: {
          id_sasaran_materi: randomUUID(),
          id_materi: materiCreated.id_materi,
          id_kelas,
        },
      });

      return materiCreated;
    });

    return res.status(201).json({
      status: "success",
      message: "Materi berhasil ditambahkan.",
      data: materiBaru,
    });
  } catch (error) {
    console.error("Error BuatMateri:", error);

    return res.status(500).json({
      message: error.message || "Terjadi kesalahan saat membuat materi.",
    });
  }
};

// ==========================================
// 3. EDIT MATERI PADA KELAS
// ==========================================

const EditMateri = async (req, res) => {
  try {
    const identitas = await ambilIdentitasGuru(req);

    if (identitas.error) {
      return res.status(identitas.error.status).json({
        message: identitas.error.message,
      });
    }

    const { id_pengguna } = identitas;
    const { id_kelas, id_materi } = req.params;

    if (!id_kelas || !id_materi) {
      return res.status(400).json({
        message: "ID kelas dan ID materi wajib diberikan.",
      });
    }

    // Pastikan kelas dibuat oleh guru ini
    const kelasValid = await cekKepemilikanKelas(id_pengguna, id_kelas);

    if (!kelasValid) {
      return res.status(403).json({
        message: "Kelas tidak ditemukan atau bukan milik Anda.",
      });
    }

    // Pastikan materi ada di kelas tersebut dan milik guru ini
    const materiLama = await prisma.materi.findFirst({
      where: {
        id_materi,
        id_guru: id_pengguna,
        sasaran_materi: {
          some: {
            id_kelas,
          },
        },
      },
    });

    if (!materiLama) {
      return res.status(404).json({
        message: "Materi tidak ditemukan pada kelas ini atau bukan milik Anda.",
      });
    }

    const { judul, deskripsi, file_materi, hapus_file } = req.body;

    if (
      judul === undefined &&
      deskripsi === undefined &&
      file_materi === undefined &&
      !hapus_file
    ) {
      return res.status(400).json({
        message: "Tidak ada data yang ingin diperbarui.",
      });
    }

    if (judul !== undefined) {
      if (typeof judul !== "string" || !judul.trim()) {
        return res.status(400).json({
          message: "Judul materi tidak boleh kosong.",
        });
      }

      if (judul.trim().length > 150) {
        return res.status(400).json({
          message: "Judul materi maksimal 150 karakter.",
        });
      }
    }

    if (deskripsi !== undefined) {
      if (typeof deskripsi !== "string" || !deskripsi.trim()) {
        return res.status(400).json({
          message: "Deskripsi materi tidak boleh kosong.",
        });
      }
    }

    const dataUpdate = {};
    let fileLamaUntukDihapus = null;

    if (judul !== undefined) {
      dataUpdate.judul = judul.trim();
    }

    if (deskripsi !== undefined) {
      dataUpdate.deskripsi = deskripsi.trim();
    }

    // Jika guru mengganti file dengan file baru
    if (file_materi) {
      const dataFileBaru = await verifikasiFileCloudinary(file_materi);
      dataUpdate.alamat_file = dataFileBaru.alamat_file;
      dataUpdate.jenis_file = dataFileBaru.jenis_file;

      if (
        materiLama.alamat_file &&
        materiLama.alamat_file !== dataFileBaru.alamat_file
      ) {
        fileLamaUntukDihapus = materiLama.alamat_file;
      }
    } else if (hapus_file === true) {
      // Jika guru menghapus lampiran lama tanpa mengganti file baru
      dataUpdate.alamat_file = null;
      dataUpdate.jenis_file = null;

      if (materiLama.alamat_file) {
        fileLamaUntukDihapus = materiLama.alamat_file;
      }
    }

    const materiDiperbarui = await prisma.materi.update({
      where: {
        id_materi,
      },
      data: dataUpdate,
    });

    // Hapus file lama di Cloudinary setelah DB berhasil diperbarui
    if (fileLamaUntukDihapus) {
      await hapusFileCloudinary(fileLamaUntukDihapus);
    }

    return res.status(200).json({
      status: "success",
      message: "Materi berhasil diperbarui.",
      data: materiDiperbarui,
    });
  } catch (error) {
    console.error("Error EditMateri:", error);

    return res.status(500).json({
      message: error.message || "Terjadi kesalahan saat memperbarui materi.",
    });
  }
};

// ==========================================
// 4. HAPUS MATERI PADA KELAS
// ==========================================

const HapusMateri = async (req, res) => {
  try {
    const identitas = await ambilIdentitasGuru(req);

    if (identitas.error) {
      return res.status(identitas.error.status).json({
        message: identitas.error.message,
      });
    }

    const { id_pengguna } = identitas;
    const { id_kelas, id_materi } = req.params;

    if (!id_kelas || !id_materi) {
      return res.status(400).json({
        message: "ID kelas dan ID materi wajib diberikan.",
      });
    }

    // Pastikan kelas dibuat oleh guru ini
    const kelasValid = await cekKepemilikanKelas(id_pengguna, id_kelas);

    if (!kelasValid) {
      return res.status(403).json({
        message: "Kelas tidak ditemukan atau bukan milik Anda.",
      });
    }

    // Pastikan materi ada pada kelas ini dan milik guru ini
    const materi = await prisma.materi.findFirst({
      where: {
        id_materi,
        id_guru: id_pengguna,
        sasaran_materi: {
          some: {
            id_kelas,
          },
        },
      },
    });

    if (!materi) {
      return res.status(404).json({
        message: "Materi tidak ditemukan pada kelas ini atau bukan milik Anda.",
      });
    }

    let materiDihapus = false;

    await prisma.$transaction(async (tx) => {
      // 1. Hapus relasi sasaran_materi untuk kelas ini terlebih dahulu
      await tx.sasaran_materi.deleteMany({
        where: {
          id_materi,
          id_kelas,
        },
      });

      // 2. Cek apakah materi masih tertaut ke kelas lain
      const sisaSasaran = await tx.sasaran_materi.count({
        where: {
          id_materi,
        },
      });

      // 3. Jika tidak ada kelas lain, hapus data materi
      if (sisaSasaran === 0) {
        await tx.materi.delete({
          where: {
            id_materi,
          },
        });

        materiDihapus = true;
      }
    });

    // Hapus file materi di Cloudinary jika materi induk ikut terhapus
    if (materiDihapus && materi.alamat_file) {
      await hapusFileCloudinary(materi.alamat_file);
    }

    return res.status(200).json({
      status: "success",
      message: "Materi berhasil dihapus.",
    });
  } catch (error) {
    console.error("Error HapusMateri:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat menghapus materi.",
    });
  }
};

module.exports = {
  AmbilMateri,
  BuatMateri,
  EditMateri,
  HapusMateri,
};