const express = require("express");
const router = express.Router();

const middleware = require("../../middlewares/AunthLoginMiddleware");
const {
  AmbilTugasKelasMurid,
  AmbilSemuaTugasMurid,
  KumpulkanTugasMurid,
  HapusPengumpulanTugasMurid,
  KirimPesanTugas,
  AmbilPesanTugasGrup,
  HapusPesanTugas,
} = require("../../controller/controllerMurid/MenuKelas_TugasMurid");

// Ambil semua tugas (sudah & belum dikerjakan) dari seluruh kelas
router.get("/Semua", middleware, AmbilSemuaTugasMurid);

// Ambil tugas berdasarkan ID kelas tertentu
router.get("/Kelas/:id_kelas", middleware, AmbilTugasKelasMurid);

// Tambah & hapus pengumpulan tugas oleh murid
router.post("/:id_tugas/Kumpulkan", middleware, KumpulkanTugasMurid);
router.delete("/:id_tugas/Kumpulkan", middleware, HapusPengumpulanTugasMurid);
router.delete("/:id_tugas/pesan/:id_pesan", middleware, HapusPesanTugas);
router.get("/:id_tugas/pesan", middleware, AmbilPesanTugasGrup);
router.post("/:id_tugas/pesan", middleware, KirimPesanTugas);
module.exports = router;
