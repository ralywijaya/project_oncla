const express = require("express");
const multer = require("multer");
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
  HapusPesanTugas,
} = require("../controller/TugasGuru");

const uploadTugas = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // Maksimal 10 MB per file
  },
}).fields([
  { name: "file_tugas", maxCount: 5 },
  { name: "files", maxCount: 5 },
]);

const handleUploadTugas = (req, res, next) => {
  uploadTugas(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        message:
          err.code === "LIMIT_FILE_SIZE"
            ? "Ukuran file maksimal 10 MB."
            : err.message || "Gagal memproses file upload.",
      });
    }
    return next();
  });
};

// Tugas
router.get("/", AmbilTugas);
router.post("/BuatTugas", handleUploadTugas, BuatTugas);
router.put("/EditTugas/:id_tugas", handleUploadTugas, EditTugas);
router.delete("/HapusTugas/:id_tugas", HapusTugas);

// Penilaian Tugas
router.get("/Penilaian/:id_tugas", AmbilPenilaianTugas);
router.post("/Penilaian/:id_pengumpulan", SimpanPenilaian);

// Chat / Diskusi Grup Tugas
router.get("/Chat/:id_tugas", AmbilChatTugas);
router.post("/Chat/:id_tugas", KirimPesanTugas);
router.delete("/Chat/:id_tugas/:id_pesan", HapusPesanTugas);

module.exports = router;