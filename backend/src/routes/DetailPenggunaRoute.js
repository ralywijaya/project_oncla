const express = require("express");
const router = express.Router();

const middleware = require("../middlewares/AunthLoginMiddleware"); // Sesuaikan path middleware JWT Anda
const { AmbilDetailPengguna } = require("../controller/DetailPengguna");

// Ambil detail lengkap pengguna berdasarkan id_pengguna di params
router.get("/:id_pengguna", middleware, AmbilDetailPengguna);

module.exports = router;
