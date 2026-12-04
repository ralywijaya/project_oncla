const { randomUUID } = require("crypto");
const prisma = require("../config/prisma.config");
const { BUCKET_PRIVATE } = require("../config/Supabase.config");
const {
  uploadFilePrivate,
  buatSignedUrlPrivate,
  hapusFileStorage,
} = require("../helpers/StorageHelper");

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

// Ambil single file dari Multer (mendukung req.file maupun req.files)
const ambilFileMateriRequest = (req) => {
  if (req.file) return req.file;
  if (req.files?.file_materi?.[0]) return req.files.file_materi[0];
  if (req.files?.file?.[0]) return req.files.file[0];
  if (req.files?.alamat_file?.[0]) return req.files.alamat_file[0];
  return null;
};

// Melampirkan Signed URL sementara untuk file materi di bucket private
const lampirkanUrlMateri = async (materi) => {
  if (!materi) return null;

  let url_file = null;
  if (materi.alamat_file) {
    url_file = materi.alamat_file.startsWith("http")
      ? materi.alamat_file
      : await buatSignedUrlPrivate(materi.alamat_file);
  }

  return {
    ...materi,
    url_file,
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
          some: { id_kelas },
        },
      },
      orderBy: {
        dibuat_pada: "desc",
      },
    });

    const materiDenganUrl = await Promise.all(
      daftarMateri.map((item) => lampirkanUrlMateri(item))
    );

    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil daftar materi.",
      kelas: kelasValid,
      jumlah: materiDenganUrl.length,
      data: materiDenganUrl,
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
  let pathFileTerupload = null;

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

    const kelasValid = await cekKepemilikanKelas(id_pengguna, id_kelas);

    if (!kelasValid) {
      return res.status(403).json({
        message: "Kelas tidak ditemukan atau bukan milik Anda.",
      });
    }

    const { judul, deskripsi } = req.body;
    const fileMateri = ambilFileMateriRequest(req);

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

    // Upload file ke Supabase bucket private jika guru melampirkan file
    let alamatFile = null;
    let jenisFile = null;

    if (fileMateri) {
      const dataFile = await uploadFilePrivate(fileMateri, "materi");
      alamatFile = dataFile?.path || dataFile?.alamat_file || null;
      jenisFile = dataFile?.jenis_file || fileMateri.mimetype || null;

      if (!alamatFile) {
        throw new Error("Path file materi dari Supabase Storage tidak ditemukan.");
      }

      pathFileTerupload = alamatFile;
    }

    // Simpan materi dan sasaran_materi dalam satu transaksi
    const materiBaru = await prisma.$transaction(async (tx) => {
      const materiCreated = await tx.materi.create({
        data: {
          id_materi: randomUUID(),
          id_guru: id_pengguna,
          judul: judul.trim(),
          deskripsi: deskripsi.trim(),
          alamat_file: alamatFile,
          jenis_file: jenisFile,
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

    const dataRespons = await lampirkanUrlMateri(materiBaru);

    return res.status(201).json({
      status: "success",
      message: "Materi berhasil ditambahkan.",
      data: dataRespons,
    });
  } catch (error) {
    // Hapus file dari Supabase jika transaksi database gagal
    if (pathFileTerupload) {
      await hapusFileStorage(BUCKET_PRIVATE, pathFileTerupload);
    }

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
  let pathFileBaru = null;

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

    const kelasValid = await cekKepemilikanKelas(id_pengguna, id_kelas);

    if (!kelasValid) {
      return res.status(403).json({
        message: "Kelas tidak ditemukan atau bukan milik Anda.",
      });
    }

    const materiLama = await prisma.materi.findFirst({
      where: {
        id_materi,
        id_guru: id_pengguna,
        sasaran_materi: {
          some: { id_kelas },
        },
      },
    });

    if (!materiLama) {
      return res.status(404).json({
        message: "Materi tidak ditemukan pada kelas ini atau bukan milik Anda.",
      });
    }

    const { judul, deskripsi, hapus_file } = req.body;
    const fileMateriBaru = ambilFileMateriRequest(req);
    const inginHapusFile = hapus_file === true || hapus_file === "true";

    if (
      judul === undefined &&
      deskripsi === undefined &&
      !fileMateriBaru &&
      !inginHapusFile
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

    if (judul !== undefined) {
      dataUpdate.judul = judul.trim();
    }

    if (deskripsi !== undefined) {
      dataUpdate.deskripsi = deskripsi.trim();
    }

    // Jika guru mengganti file dengan file baru
    if (fileMateriBaru) {
      const dataFileBaru = await uploadFilePrivate(fileMateriBaru, "materi");
      const alamatBaru =
        dataFileBaru?.path || dataFileBaru?.alamat_file || null;

      if (!alamatBaru) {
        throw new Error("Path file materi dari Supabase Storage tidak ditemukan.");
      }

      pathFileBaru = alamatBaru;
      dataUpdate.alamat_file = alamatBaru;
      dataUpdate.jenis_file =
        dataFileBaru?.jenis_file || fileMateriBaru.mimetype || null;
    } else if (inginHapusFile) {
      dataUpdate.alamat_file = null;
      dataUpdate.jenis_file = null;
    }

    const materiDiperbarui = await prisma.materi.update({
      where: { id_materi },
      data: dataUpdate,
    });

    // Hapus file lama dari Supabase Storage jika diganti atau dihapus
    if ((fileMateriBaru || inginHapusFile) && materiLama.alamat_file) {
      await hapusFileStorage(BUCKET_PRIVATE, materiLama.alamat_file);
    }

    const dataRespons = await lampirkanUrlMateri(materiDiperbarui);

    return res.status(200).json({
      status: "success",
      message: "Materi berhasil diperbarui.",
      data: dataRespons,
    });
  } catch (error) {
    if (pathFileBaru) {
      await hapusFileStorage(BUCKET_PRIVATE, pathFileBaru);
    }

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

    const kelasValid = await cekKepemilikanKelas(id_pengguna, id_kelas);

    if (!kelasValid) {
      return res.status(403).json({
        message: "Kelas tidak ditemukan atau bukan milik Anda.",
      });
    }

    const materi = await prisma.materi.findFirst({
      where: {
        id_materi,
        id_guru: id_pengguna,
        sasaran_materi: {
          some: { id_kelas },
        },
      },
    });

    if (!materi) {
      return res.status(404).json({
        message: "Materi tidak ditemukan pada kelas ini atau bukan milik Anda.",
      });
    }

    let materiDihapusPermanen = false;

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
        where: { id_materi },
      });

      // 3. Jika tidak ada kelas lain, hapus data materi
      if (sisaSasaran === 0) {
        await tx.materi.delete({
          where: { id_materi },
        });
        materiDihapusPermanen = true;
      }
    });

    // Hapus file fisik di Supabase Storage jika materi sudah tidak dipakai kelas mana pun
    if (materiDihapusPermanen && materi.alamat_file) {
      await hapusFileStorage(BUCKET_PRIVATE, materi.alamat_file);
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