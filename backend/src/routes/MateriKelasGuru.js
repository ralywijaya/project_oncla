const express = require("express");
const router = express.Router();

const {
  AmbilMateri,
  BuatMateri,
  EditMateri,
  HapusMateri,
} = require("../controller/MateriGuruController");

router.get("/:id_kelas", AmbilMateri);
router.post("/BuatMateri/:id_kelas", BuatMateri);
router.put("/EditMateri/:id_kelas/:id_materi", EditMateri);
router.delete("/HapusMateri/:id_kelas/:id_materi", HapusMateri);

module.exports = router;
