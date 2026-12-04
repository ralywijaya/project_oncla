const prisma = require("../../config/prisma.config");
const { buatSignedUrlPrivate } = require("../../helpers/StorageHelper");
const {
  isValidUUID,
  validasiAksesMurid,
  cekKeanggotaanKelas,
  errorServer,
} = require("./ValidasiMurid");

// =====================================================
// HELPER RESOLVE URL FILE MATERI (BUCKET PRIVATE)
// =====================================================

const resolveUrlMateri = async (alamatFile) => {
  if (!alamatFile) return null;
  if (alamatFile.startsWith("http")) return alamatFile;
  return await buatSignedUrlPrivate(alamatFile);
};

// =====================================================
// 1. AMBIL MATERI BERDASARKAN SATU KELAS
// =====================================================

const AmbilMateriKelasMurid = async (req, res) => {
  try {
    // 1. Validasi sesi & peran MURID
    const akses = await validasiAksesMurid(req);
    if (!akses.valid) {
      return res.status(akses.status).json({ message: akses.message });
    }

    const { id_kelas } = req.params;
    if (!isValidUUID(id_kelas)) {
      return res.status(400).json({ message: "Format ID kelas tidak valid." });
    }

    // 2. Pastikan murid terdaftar di kelas tersebut
    const anggota = await cekKeanggotaanKelas(id_kelas, akses.id_pengguna);
    if (!anggota) {
      return res.status(403).json({
        message: "Anda tidak memiliki akses untuk melihat materi di kelas ini.",
      });
    }

    // 3. Ambil materi yang ditujukan ke kelas ini
    const sasaran = await prisma.sasaran_materi.findMany({
      where: { id_kelas },
      include: {
        materi: {
          include: {
            pengguna: {
              select: {
                id_pengguna: true,
                nama: true,
              },
            },
          },
        },
      },
      orderBy: {
        materi: {
          dibuat_pada: "desc",
        },
      },
    });

    // 4. Deduplikasi materi berdasarkan id_materi agar tidak tampil ganda
    const mapMateri = new Map();

    sasaran.forEach((item) => {
      const m = item.materi;
      if (!m) return;

      if (!mapMateri.has(m.id_materi)) {
        mapMateri.set(m.id_materi, {
          id_sasaran_materi: item.id_sasaran_materi,
          id_materi: m.id_materi,
          judul: m.judul,
          deskripsi: m.deskripsi,
          alamat_file: m.alamat_file,
          jenis_file: m.jenis_file,
          dibuat_pada: m.dibuat_pada,
          nama_guru: m.pengguna?.nama || "Guru",
        });
      }
    });

    const dataMateri = await Promise.all(
      Array.from(mapMateri.values()).map(async (item) => ({
        ...item,
        alamat_file: await resolveUrlMateri(item.alamat_file),
      }))
    );

    return res.status(200).json({
      status: "success",
      jumlah: dataMateri.length,
      data: dataMateri,
    });
  } catch (error) {
    return errorServer(
      res,
      error,
      "AmbilMateriKelasMurid",
      "Gagal mengambil daftar materi kelas."
    );
  }
};

// =====================================================
// 2. AMBIL SEMUA MATERI DARI SELURUH KELAS YANG DIIKUTI
// =====================================================

const AmbilSemuaMateriMurid = async (req, res) => {
  try {
    // 1. Validasi sesi & peran MURID
    const akses = await validasiAksesMurid(req);
    if (!akses.valid) {
      return res.status(akses.status).json({ message: akses.message });
    }

    const { id_pengguna } = akses;

    // 2. Ambil semua ID kelas yang diikuti murid
    const keanggotaan = await prisma.anggota_kelas.findMany({
      where: { id_siswa: id_pengguna },
      select: { id_kelas: true },
    });

    const daftarIdKelas = keanggotaan.map((item) => item.id_kelas);

    // 3. Cari materi yang ditujukan ke kelas-kelas murid ATAU langsung ke id_siswa
    const sasaran = await prisma.sasaran_materi.findMany({
      where: {
        OR: [
          { id_siswa: id_pengguna },
          ...(daftarIdKelas.length > 0
            ? [{ id_kelas: { in: daftarIdKelas } }]
            : []),
        ],
      },
      include: {
        kelas: {
          select: {
            id_kelas: true,
            nama_kelas: true,
          },
        },
        materi: {
          include: {
            pengguna: {
              select: {
                id_pengguna: true,
                nama: true,
              },
            },
          },
        },
      },
      orderBy: {
        materi: {
          dibuat_pada: "desc",
        },
      },
    });

    // 4. Gabungkan materi yang sama jika dibagikan ke lebih dari satu kelas murid
    const mapMateri = new Map();

    sasaran.forEach((item) => {
      const m = item.materi;
      if (!m) return;

      const namaKelas = item.kelas?.nama_kelas;

      if (!mapMateri.has(m.id_materi)) {
        mapMateri.set(m.id_materi, {
          id_sasaran_materi: item.id_sasaran_materi,
          id_materi: m.id_materi,
          judul: m.judul,
          deskripsi: m.deskripsi,
          alamat_file: m.alamat_file,
          jenis_file: m.jenis_file,
          dibuat_pada: m.dibuat_pada,
          nama_guru: m.pengguna?.nama || "Guru",
          daftar_kelas: namaKelas ? [namaKelas] : [],
        });
      } else if (namaKelas) {
        const existing = mapMateri.get(m.id_materi);
        if (!existing.daftar_kelas.includes(namaKelas)) {
          existing.daftar_kelas.push(namaKelas);
        }
      }
    });

    const semuaMateri = await Promise.all(
      Array.from(mapMateri.values()).map(async (item) => ({
        ...item,
        alamat_file: await resolveUrlMateri(item.alamat_file),
      }))
    );

    return res.status(200).json({
      status: "success",
      jumlah: semuaMateri.length,
      data: semuaMateri,
    });
  } catch (error) {
    return errorServer(
      res,
      error,
      "AmbilSemuaMateriMurid",
      "Gagal mengambil semua materi pembelajaran."
    );
  }
};

module.exports = {
  AmbilMateriKelasMurid,
  AmbilSemuaMateriMurid,
};