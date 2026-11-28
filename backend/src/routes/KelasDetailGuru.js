
const express = require("express");
const router = express.Router();

const {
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
} = require("../controller/KelasDetailGuruController");

const Login = require("../middlewares/AunthLoginMiddleware");

// Semua endpoint di bawah wajib login.
router.use(Login);

// =====================================================
// KELAS
// =====================================================

router.get("/", AmbilKelasGuru);
router.post("/BuatKelas", BuatKelas);
router.put("/EditKelas/:id_kelas", EditKelas);

// =====================================================
// MURID
// =====================================================

router.get("/:id_kelas/Murid", AmbilMuridKelas);

// =====================================================
// TUGAS
// =====================================================
router.delete("/:id_kelas/Murid/:id_anggota", HapusMuridKelas);
router.get("/:id_kelas/Tugas", AmbilTugasKelas);
router.post("/:id_kelas/Tugas", BuatTugas);

router.put("/Tugas/:id_tugas", EditTugas);
router.delete("/Tugas/:id_tugas", HapusTugas);

// =====================================================
// MATERI
// =====================================================

router.get("/:id_kelas/Materi", AmbilMateriKelas);

router.put("/Materi/:id_materi", EditMateri);
router.delete("/Materi/:id_materi", HapusMateri);

// =====================================================
// PENILAIAN
// =====================================================

router.get("/Tugas/:id_tugas/Penilaian", AmbilPenilaianTugas);

router.post(
  "/PengumpulanTugas/:id_pengumpulan/Penilaian",
  SimpanPenilaian
);

// =====================================================
// PESAN
// =====================================================

router.get(
  "/PengumpulanTugas/:id_pengumpulan/Pesan",
  AmbilPesanTugas
);

router.post(
  "/PengumpulanTugas/:id_pengumpulan/Pesan",
  KirimPesanTugas
);

module.exports = router;