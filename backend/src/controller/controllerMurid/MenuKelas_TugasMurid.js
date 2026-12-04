const prisma = require("../../config/prisma.config");
const { randomUUID } = require("crypto");
const { BUCKET_PUBLIC } = require("../../config/Supabase.config");
const {
  buatSignedUrlPrivate,
  hapusFileStorage,
} = require("../../helpers/StorageHelper");
const {
  isValidUUID,
  validasiAksesMurid,
  cekKeanggotaanKelas,
  errorServer,
} = require("./ValidasiMurid");

// =====================================================
// HELPER RESOLVE URL FILE TUGAS & JAWABAN MURID
// =====================================================

const lampirkanUrlFileTugas = async (daftarTugas) => {
  return Promise.all(
    daftarTugas.map(async (tugas) => {
      // 1. Resolve file soal dari guru (bucket private -> Signed URL)
      const fileDenganUrl = await Promise.all(
        (tugas.file_tugas || []).map(async (file) => ({
          ...file,
          url_file: file.alamat_file?.startsWith("http")
            ? file.alamat_file
            : await buatSignedUrlPrivate(file.alamat_file),
        }))
      );

      // 2. Resolve file jawaban murid jika tersimpan sebagai path privat
      let pengumpulanFix = tugas.pengumpulan;
      if (pengumpulanFix?.alamat_file) {
        const daftarBagian = pengumpulanFix.alamat_file
          .split("|")
          .map((u) => u.trim())
          .filter(Boolean);

        const daftarUrl = await Promise.all(
          daftarBagian.map((item) =>
            item.startsWith("http") ? item : buatSignedUrlPrivate(item)
          )
        );

        pengumpulanFix = {
          ...pengumpulanFix,
          alamat_file: daftarUrl.filter(Boolean).join(" | "),
        };
      }

      return {
        ...tugas,
        file_tugas: fileDenganUrl,
        pengumpulan: pengumpulanFix,
      };
    })
  );
};

// =====================================================
// 1. AMBIL TUGAS BERDASARKAN SATU KELAS
// =====================================================

const AmbilTugasKelasMurid = async (req, res) => {
  try {
    const akses = await validasiAksesMurid(req);
    if (!akses.valid) {
      return res.status(akses.status).json({ message: akses.message });
    }

    const { id_kelas } = req.params;
    if (!isValidUUID(id_kelas)) {
      return res.status(400).json({ message: "Format ID kelas tidak valid." });
    }

    // Validasi bahwa murid terdaftar di kelas ini
    const anggota = await cekKeanggotaanKelas(id_kelas, akses.id_pengguna);
    if (!anggota) {
      return res.status(403).json({
        message: "Anda tidak memiliki akses untuk melihat tugas di kelas ini.",
      });
    }

    const sasaran = await prisma.sasaran_tugas.findMany({
      where: { id_kelas },
      include: {
        kelas: {
          select: {
            id_kelas: true,
            nama_kelas: true,
          },
        },
        tugas: {
          include: {
            file_tugas: true,
            link_kuis: true,
            pengguna: {
              select: {
                id_pengguna: true,
                nama: true,
              },
            },
            // Hanya ambil pengumpulan milik murid yang sedang login
            pengumpulan_tugas: {
              where: {
                id_siswa: akses.id_pengguna,
              },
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
    });

    const mapTugas = new Map();

    sasaran.forEach((item) => {
      const t = item.tugas;
      if (!t) return;

      const pengumpulanSiswa = t.pengumpulan_tugas?.[0] || null;
      const sudahSubmit = Boolean(
        pengumpulanSiswa && pengumpulanSiswa.status !== "BELUM_KUMPUL"
      );

      if (!mapTugas.has(t.id_tugas)) {
        mapTugas.set(t.id_tugas, {
          id_tugas: t.id_tugas,
          judul: t.judul,
          deskripsi: t.deskripsi,
          jenis_tugas: t.jenis_tugas,
          tenggat_waktu: t.tenggat_waktu,
          status: t.status,
          dibuat_pada: t.dibuat_pada,
          nama_guru: t.pengguna?.nama || "Guru",
          file_tugas: t.file_tugas || [],
          link_kuis: t.link_kuis || null,
          daftar_kelas: item.kelas ? [item.kelas.nama_kelas] : [],
          sudah_dikerjakan: sudahSubmit,
          pengumpulan: sudahSubmit ? pengumpulanSiswa : null,
        });
      }
    });

    const dataTugas = await lampirkanUrlFileTugas(
      Array.from(mapTugas.values())
    );

    return res.status(200).json({
      status: "success",
      jumlah: dataTugas.length,
      data: dataTugas,
    });
  } catch (error) {
    return errorServer(
      res,
      error,
      "AmbilTugasKelasMurid",
      "Gagal mengambil daftar tugas kelas."
    );
  }
};

// =====================================================
// 2. AMBIL SEMUA TUGAS DARI SELURUH KELAS YANG DIIKUTI
// =====================================================

const AmbilSemuaTugasMurid = async (req, res) => {
  try {
    const akses = await validasiAksesMurid(req);
    if (!akses.valid) {
      return res.status(akses.status).json({ message: akses.message });
    }

    const { id_pengguna } = akses;

    // 1. Ambil daftar ID kelas yang diikuti murid
    const keanggotaan = await prisma.anggota_kelas.findMany({
      where: { id_siswa: id_pengguna },
      select: { id_kelas: true },
    });

    const daftarIdKelas = keanggotaan.map((item) => item.id_kelas);

    // 2. Ambil semua tugas dari kelas yang diikuti ATAU ditunjuk langsung ke id_siswa
    const sasaran = await prisma.sasaran_tugas.findMany({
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
        tugas: {
          include: {
            file_tugas: true,
            link_kuis: true,
            pengguna: {
              select: {
                id_pengguna: true,
                nama: true,
              },
            },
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
    });

    // 3. Deduplikasi & pisahkan tugas yang sudah vs belum dikerjakan
    const mapTugas = new Map();

    sasaran.forEach((item) => {
      const t = item.tugas;
      if (!t) return;

      const pengumpulanSiswa = t.pengumpulan_tugas?.[0] || null;
      const sudahSubmit = Boolean(
        pengumpulanSiswa && pengumpulanSiswa.status !== "BELUM_KUMPUL"
      );
      const namaKelas = item.kelas?.nama_kelas;

      if (!mapTugas.has(t.id_tugas)) {
        mapTugas.set(t.id_tugas, {
          id_tugas: t.id_tugas,
          judul: t.judul,
          deskripsi: t.deskripsi,
          jenis_tugas: t.jenis_tugas,
          tenggat_waktu: t.tenggat_waktu,
          status: t.status,
          dibuat_pada: t.dibuat_pada,
          nama_guru: t.pengguna?.nama || "Guru",
          file_tugas: t.file_tugas || [],
          link_kuis: t.link_kuis || null,
          daftar_kelas: namaKelas ? [namaKelas] : [],
          sudah_dikerjakan: sudahSubmit,
          pengumpulan: sudahSubmit ? pengumpulanSiswa : null,
        });
      } else if (namaKelas) {
        const existing = mapTugas.get(t.id_tugas);
        if (!existing.daftar_kelas.includes(namaKelas)) {
          existing.daftar_kelas.push(namaKelas);
        }
      }
    });

    const semuaTugas = await lampirkanUrlFileTugas(
      Array.from(mapTugas.values())
    );
    const tugasBelumDikerjakan = semuaTugas.filter((t) => !t.sudah_dikerjakan);
    const tugasSudahDikerjakan = semuaTugas.filter((t) => t.sudah_dikerjakan);

    return res.status(200).json({
      status: "success",
      jumlah: semuaTugas.length,
      data: semuaTugas,
      tugas_belum_dikerjakan: tugasBelumDikerjakan,
      tugas_sudah_dikerjakan: tugasSudahDikerjakan,
    });
  } catch (error) {
    return errorServer(
      res,
      error,
      "AmbilSemuaTugasMurid",
      "Gagal mengambil semua daftar tugas."
    );
  }
};

// =====================================================
// 3. PENAMBAHAN / PENGUMPULAN TUGAS OLEH MURID
// =====================================================

const KumpulkanTugasMurid = async (req, res) => {
  try {
    // 1. Validasi sesi & peran MURID
    const akses = await validasiAksesMurid(req);
    if (!akses.valid) {
      return res.status(akses.status).json({ message: akses.message });
    }

    const { id_pengguna } = akses;
    const { id_tugas } = req.params;

    if (!isValidUUID(id_tugas)) {
      return res.status(400).json({ message: "Format ID tugas tidak valid." });
    }

    // 2. Validasi input jawaban_teks & alamat_file (lampiran)
    const { jawaban_teks, alamat_file } = req.body;

    const teksBersih =
      typeof jawaban_teks === "string" ? jawaban_teks.trim() : "";
    const fileBersih =
      typeof alamat_file === "string" ? alamat_file.trim() : "";

    if (!teksBersih && !fileBersih) {
      return res.status(400).json({
        message: "Isi jawaban teks atau unggah minimal 1 file lampiran.",
      });
    }

    if (teksBersih.length > 10000) {
      return res.status(400).json({
        message: "Jawaban teks maksimal 10.000 karakter.",
      });
    }

    // Kolom alamat_file di database Prisma bertipe VarChar(500)
    if (fileBersih.length > 500) {
      return res.status(400).json({
        message: "URL lampiran melebihi batas maksimal 500 karakter.",
      });
    }

    // Validasi keamanan protokol URL lampiran (hanya http/https)
    if (fileBersih) {
      const daftarUrl = fileBersih
        .split("|")
        .map((u) => u.trim())
        .filter(Boolean);

      for (const urlStr of daftarUrl) {
        try {
          const parsedUrl = new URL(urlStr);
          if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            throw new Error("Protokol URL tidak valid");
          }
        } catch {
          return res.status(400).json({
            message: "Format URL lampiran tidak valid.",
          });
        }
      }
    }

    // 3. Cek keberadaan tugas
    const tugas = await prisma.tugas.findUnique({
      where: { id_tugas },
      include: {
        sasaran_tugas: true,
      },
    });

    if (!tugas) {
      return res.status(404).json({
        message: "Tugas tidak ditemukan.",
      });
    }

    // 4. Pastikan murid merupakan sasaran sah dari tugas ini
    const daftarIdKelasSasaran = tugas.sasaran_tugas
      .map((s) => s.id_kelas)
      .filter(Boolean);

    const ditunjukLangsung = tugas.sasaran_tugas.some(
      (s) => s.id_siswa === id_pengguna
    );

    let berhakAkses = ditunjukLangsung;

    if (!berhakAkses && daftarIdKelasSasaran.length > 0) {
      const keanggotaan = await prisma.anggota_kelas.findFirst({
        where: {
          id_siswa: id_pengguna,
          id_kelas: {
            in: daftarIdKelasSasaran,
          },
        },
      });
      berhakAkses = Boolean(keanggotaan);
    }

    if (!berhakAkses) {
      return res.status(403).json({
        message: "Anda tidak terdaftar sebagai penerima tugas ini.",
      });
    }

    // 5. Pastikan belum pernah mengumpulkan tugas yang sama
    const sudahAda = await prisma.pengumpulan_tugas.findUnique({
      where: {
        id_tugas_id_siswa: {
          id_tugas,
          id_siswa: id_pengguna,
        },
      },
    });

    if (sudahAda && sudahAda.status !== "BELUM_KUMPUL") {
      return res.status(409).json({
        message:
          "Tugas ini sudah dikumpulkan. Hapus pengumpulan sebelumnya jika ingin mengirim ulang.",
      });
    }

    // 6. Tentukan status keterlambatan otomatis berdasarkan tenggat_waktu
    const sekarang = new Date();
    const melewatiTenggat =
      tugas.tenggat_waktu && sekarang > new Date(tugas.tenggat_waktu);

    const statusPengumpulan = melewatiTenggat ? "TERLAMBAT" : "DIKUMPULKAN";

    // 7. Simpan atau perbarui data pengumpulan ke database
    const dataPengumpulan = sudahAda
      ? await prisma.pengumpulan_tugas.update({
          where: { id_pengumpulan: sudahAda.id_pengumpulan },
          data: {
            jawaban_teks: teksBersih || null,
            alamat_file: fileBersih || null,
            status: statusPengumpulan,
            dikumpulkan_pada: sekarang,
          },
          include: {
            penilaian: true,
          },
        })
      : await prisma.pengumpulan_tugas.create({
          data: {
            id_pengumpulan: randomUUID(),
            id_tugas,
            id_siswa: id_pengguna,
            jawaban_teks: teksBersih || null,
            alamat_file: fileBersih || null,
            status: statusPengumpulan,
            dikumpulkan_pada: sekarang,
          },
          include: {
            penilaian: true,
          },
        });

    return res.status(201).json({
      status: "success",
      message: melewatiTenggat
        ? "Tugas berhasil dikumpulkan (status: Terlambat)."
        : "Tugas berhasil dikumpulkan.",
      data: dataPengumpulan,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Tugas ini sudah pernah dikumpulkan.",
      });
    }
    return errorServer(
      res,
      error,
      "KumpulkanTugasMurid",
      "Gagal mengumpulkan tugas."
    );
  }
};

// =====================================================
// 4. HAPUS PENAMBAHAN / PENGUMPULAN TUGAS OLEH MURID
// =====================================================

const HapusPengumpulanTugasMurid = async (req, res) => {
  try {
    const akses = await validasiAksesMurid(req);
    if (!akses.valid) {
      return res.status(akses.status).json({ message: akses.message });
    }

    const { id_pengguna } = akses;
    const { id_tugas } = req.params;

    if (!isValidUUID(id_tugas)) {
      return res.status(400).json({ message: "Format ID tugas tidak valid." });
    }

    // Cari data pengumpulan milik murid ini
    const pengumpulan = await prisma.pengumpulan_tugas.findUnique({
      where: {
        id_tugas_id_siswa: {
          id_tugas,
          id_siswa: id_pengguna,
        },
      },
      include: {
        penilaian: true,
        _count: {
          select: {
            pesan_tugas: true,
          },
        },
      },
    });

    if (!pengumpulan || pengumpulan.status === "BELUM_KUMPUL") {
      return res.status(404).json({
        message: "Data pengumpulan tugas tidak ditemukan.",
      });
    }

    // Proteksi nilai guru: tidak boleh dihapus jika sudah dinilai
    if (pengumpulan.penilaian) {
      return res.status(400).json({
        message:
          "Pengumpulan tugas tidak dapat dihapus karena sudah dinilai oleh guru.",
      });
    }

    const fileLama = pengumpulan.alamat_file;

    // Jika murid punya pesan chat di tugas ini, reset ke BELUM_KUMPUL agar chat tidak ikut terhapus
    if (pengumpulan._count?.pesan_tugas > 0) {
      await prisma.pengumpulan_tugas.update({
        where: { id_pengumpulan: pengumpulan.id_pengumpulan },
        data: {
          status: "BELUM_KUMPUL",
          jawaban_teks: null,
          alamat_file: null,
          dikumpulkan_pada: null,
        },
      });
    } else {
      await prisma.pengumpulan_tugas.delete({
        where: {
          id_pengumpulan: pengumpulan.id_pengumpulan,
        },
      });
    }

    // Hapus file lampiran jawaban dari bucket public Supabase
    if (fileLama) {
      const daftarUrl = fileLama
        .split("|")
        .map((u) => u.trim())
        .filter(Boolean);

      for (const url of daftarUrl) {
        await hapusFileStorage(BUCKET_PUBLIC, url);
      }
    }

    return res.status(200).json({
      status: "success",
      message: "Pengumpulan tugas berhasil dihapus.",
    });
  } catch (error) {
    return errorServer(
      res,
      error,
      "HapusPengumpulanTugasMurid",
      "Gagal menghapus pengumpulan tugas."
    );
  }
};

// =====================================================
// 5. CHAT TUGAS GRUP (AMBIL SEMUA PESAN DALAM SATU TUGAS)
// =====================================================

const AmbilPesanTugasGrup = async (req, res) => {
  try {
    const akses = await validasiAksesMurid(req);
    if (!akses.valid) {
      return res.status(akses.status).json({ message: akses.message });
    }

    const { id_tugas } = req.params;
    if (!isValidUUID(id_tugas)) {
      return res.status(400).json({ message: "Format ID tugas tidak valid." });
    }

    const daftarPesan = await prisma.pesan_tugas.findMany({
      where: {
        pengumpulan: {
          id_tugas: id_tugas,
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
        pengumpulan: {
          select: {
            id_tugas: true,
          },
        },
      },
      orderBy: {
        dikirim_pada: "asc",
      },
    });

    const pesanFormatted = daftarPesan.map((pesan) => {
      let text = pesan.isi_pesan;
      let replyData = null;

      try {
        if (pesan.isi_pesan.startsWith("{") && pesan.isi_pesan.endsWith("}")) {
          const parsed = JSON.parse(pesan.isi_pesan);
          text = parsed.text;
          replyData = parsed.replyTo;
        }
      } catch {
        text = pesan.isi_pesan;
      }

      return {
        id_pesan: pesan.id_pesan,
        id_pengumpulan: pesan.id_pengumpulan,
        id_pengirim: pesan.id_pengirim,
        pengirim: {
          nama: pesan.pengirim?.nama || "Pengguna",
          foto_profil: pesan.pengirim?.foto_profil || null,
          peran: pesan.pengirim?.peran || "MURID",
        },
        isi_pesan: text,
        reply: replyData,
        dikirim_pada: pesan.dikirim_pada,
      };
    });

    return res.status(200).json({
      status: "success",
      data: pesanFormatted,
    });
  } catch (error) {
    return errorServer(
      res,
      error,
      "AmbilPesanTugasGrup",
      "Gagal mengambil pesan chat tugas."
    );
  }
};

// =====================================================
// 6. KIRIM PESAN CHAT TUGAS (MURID / GURU)
// =====================================================

const KirimPesanTugas = async (req, res) => {
  try {
    const akses = await validasiAksesMurid(req);
    if (!akses.valid) {
      return res.status(akses.status).json({ message: akses.message });
    }

    const { id_pengguna } = akses;
    const { id_tugas } = req.params;
    const { isi_pesan, reply } = req.body;

    if (!isValidUUID(id_tugas)) {
      return res.status(400).json({ message: "Format ID tugas tidak valid." });
    }

    if (!isi_pesan || !isi_pesan.trim()) {
      return res.status(400).json({ message: "Pesan tidak boleh kosong." });
    }

    let pengumpulan = await prisma.pengumpulan_tugas.findUnique({
      where: {
        id_tugas_id_siswa: {
          id_tugas,
          id_siswa: id_pengguna,
        },
      },
    });

    if (!pengumpulan) {
      pengumpulan = await prisma.pengumpulan_tugas.create({
        data: {
          id_pengumpulan: randomUUID(),
          id_tugas,
          id_siswa: id_pengguna,
          status: "BELUM_KUMPUL",
          jawaban_teks: null,
          alamat_file: null,
          dikumpulkan_pada: null,
        },
      });
    }

    let formatPesan = isi_pesan.trim();
    if (reply && reply.id_pesan) {
      formatPesan = JSON.stringify({
        text: isi_pesan.trim(),
        replyTo: {
          id_pesan: reply.id_pesan,
          pengirim: reply.pengirim,
          text: reply.text,
        },
      });
    }

    const pesanBaru = await prisma.pesan_tugas.create({
      data: {
        id_pesan: randomUUID(),
        id_pengumpulan: pengumpulan.id_pengumpulan,
        id_pengirim: id_pengguna,
        isi_pesan: formatPesan,
      },
      include: {
        pengirim: {
          select: {
            nama: true,
            foto_profil: true,
            peran: true,
          },
        },
      },
    });

    return res.status(201).json({
      status: "success",
      message: "Pesan terkirim.",
      data: {
        id_pesan: pesanBaru.id_pesan,
        id_pengumpulan: pesanBaru.id_pengumpulan,
        id_pengirim: pesanBaru.id_pengirim,
        pengirim: {
          nama: pesanBaru.pengirim?.nama || "Pengguna",
          foto_profil: pesanBaru.pengirim?.foto_profil || null,
          peran: pesanBaru.pengirim?.peran || "MURID",
        },
        isi_pesan: isi_pesan.trim(),
        reply: reply || null,
        dikirim_pada: pesanBaru.dikirim_pada,
      },
    });
  } catch (error) {
    return errorServer(
      res,
      error,
      "KirimPesanTugas",
      "Gagal mengirimkan pesan chat."
    );
  }
};

// =====================================================
// 7. HAPUS PESAN CHAT TUGAS OLEH PENGIRIM
// =====================================================

const HapusPesanTugas = async (req, res) => {
  try {
    const akses = await validasiAksesMurid(req);
    if (!akses.valid) {
      return res.status(akses.status).json({ message: akses.message });
    }

    const { id_pengguna } = akses;
    const { id_tugas, id_pesan } = req.params;

    if (!isValidUUID(id_tugas) || !isValidUUID(id_pesan)) {
      return res.status(400).json({
        message: "Format ID tugas atau ID pesan tidak valid.",
      });
    }

    const pesan = await prisma.pesan_tugas.findUnique({
      where: { id_pesan },
      include: {
        pengumpulan: {
          select: {
            id_tugas: true,
          },
        },
      },
    });

    if (!pesan || pesan.pengumpulan?.id_tugas !== id_tugas) {
      return res.status(404).json({
        message: "Pesan tidak ditemukan.",
      });
    }

    if (pesan.id_pengirim !== id_pengguna) {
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

    return errorServer(
      res,
      error,
      "HapusPesanTugas",
      "Gagal menghapus pesan chat."
    );
  }
};

module.exports = {
  AmbilTugasKelasMurid,
  AmbilSemuaTugasMurid,
  KumpulkanTugasMurid,
  HapusPengumpulanTugasMurid,
  AmbilPesanTugasGrup,
  KirimPesanTugas,
  HapusPesanTugas,
};