const express = require("express");
const router = express.Router();

const middleware = require("../middlewares/AunthLoginMiddleware"); // Sesuaikan path middleware JWT Anda
const { AmbilSemuaMateriGuru } = require("../controller/AmbilSemuaMateriGuru");

// Ambil semua materi yang dibuat oleh guru
router.get("/", middleware, AmbilSemuaMateriGuru);

module.exports = router;
