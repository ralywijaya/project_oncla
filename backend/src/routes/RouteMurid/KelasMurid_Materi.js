const express = require("express");
const router = express.Router();

const middleware = require("../../middlewares/AunthLoginMiddleware");
const {
  AmbilMateriKelasMurid,
  AmbilSemuaMateriMurid,
} = require("../../controller/controllerMurid/MenuKelas_MateriMurid");

// Ambil semua materi dari seluruh kelas yang diikuti
router.get("/Semua", middleware, AmbilSemuaMateriMurid);

// Ambil materi berdasarkan ID kelas tertentu
router.get("/Kelas/:id_kelas", middleware, AmbilMateriKelasMurid);

module.exports = router;
