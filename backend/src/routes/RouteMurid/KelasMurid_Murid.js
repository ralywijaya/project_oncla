const express = require("express");
const router = express.Router();

const middleware = require("../../middlewares/AunthLoginMiddleware"); // Sesuaikan dengan path middleware JWT Anda
const {
  GabungKelasMurid,
  AmbilKelasMurid,
  AmbilDetailKelasMurid,
  AmbilMuridKelasMurid,
} = require("../../controller/controllerMurid/MenuKelas_Murid");

// Daftar & Gabung Kelas
router.get("/", middleware, AmbilKelasMurid);
router.post("/GabungKelas", middleware, GabungKelasMurid);

// Detail Kelas & Daftar Anggota Murid di Kelas
router.get("/:id_kelas", middleware, AmbilDetailKelasMurid);
router.get("/:id_kelas/Murid", middleware, AmbilMuridKelasMurid);

module.exports = router;
