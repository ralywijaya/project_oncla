const express = require("express");
const multer = require("multer");
const router = express.Router();

const {
  AmbilMateri,
  BuatMateri,
  EditMateri,
  HapusMateri,
} = require("../controller/MateriGuruController");

const uploadMateri = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // Maksimal 15 MB per file materi
  },
}).fields([
  { name: "file_materi", maxCount: 1 },
  { name: "file", maxCount: 1 },
  { name: "alamat_file", maxCount: 1 },
]);

const handleUploadMateri = (req, res, next) => {
  uploadMateri(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        message:
          err.code === "LIMIT_FILE_SIZE"
            ? "Ukuran file materi maksimal 15 MB."
            : err.message || "Gagal memproses file upload.",
      });
    }
    return next();
  });
};

router.get("/:id_kelas", AmbilMateri);
router.post("/BuatMateri/:id_kelas", handleUploadMateri, BuatMateri);
router.put("/EditMateri/:id_kelas/:id_materi", handleUploadMateri, EditMateri);
router.delete("/HapusMateri/:id_kelas/:id_materi", HapusMateri);

module.exports = router;