const express = require("express");
const router = express.Router();

const {
  BuatTugas,
  EditTugas,
  AmbilTugas,
  HapusTugas,
  AmbilPenilaianTugas,
  SimpanPenilaian,
  AmbilChatTugas,
  KirimPesanTugas,
} = require("../controller/TugasGuru");

// Tugas
router.get("/", AmbilTugas);
router.post("/BuatTugas", BuatTugas);
router.put("/EditTugas/:id_tugas", EditTugas);
router.delete("/HapusTugas/:id_tugas", HapusTugas);

// Penilaian Tugas
router.get("/Penilaian/:id_tugas", AmbilPenilaianTugas);
router.post("/Penilaian/:id_pengumpulan", SimpanPenilaian);

// Chat / Diskusi Tugas
router.get("/Chat/:id_tugas", AmbilChatTugas);
router.post("/Chat/:id_pengumpulan", KirimPesanTugas);

module.exports = router;