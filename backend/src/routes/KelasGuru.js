const express = require("express");
const router = express.Router();

const {
  AmbilKelasGuru,
  EditKelas,
  BuatKelas,
} = require("../controller/KelasGuruController");

router.get("/", AmbilKelasGuru);
router.put("/EditKelas/:id_kelas", EditKelas);
router.post("/BuatKelas", BuatKelas);

module.exports = router;
