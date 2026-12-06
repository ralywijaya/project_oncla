const express = require("express");
const router = express.Router();

const middleware = require("../middlewares/AunthLoginMiddleware"); // Sesuaikan path middleware JWT Anda
const { AmbilSemuaTugasGuru } = require("../controller/AmbilSemuaTugasGuru");

// Ambil semua tugas yang dibuat oleh guru
router.get("/", middleware, AmbilSemuaTugasGuru);

module.exports = router;
