const multer = require("multer");

const MIME_GAMBAR = ["image/jpeg", "image/png", "image/webp"];

const MIME_DOKUMEN_DAN_GAMBAR = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
];

// 1. Middleware khusus upload gambar publik (maks 5 MB)
const uploadGambarPublic = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (req, file, cb) => {
    if (!MIME_GAMBAR.includes(file.mimetype)) {
      return cb(
        new Error("Format file tidak didukung. Gunakan JPG, PNG, atau WEBP."),
        false
      );
    }
    cb(null, true);
  },
});

// 2. Middleware khusus upload dokumen/lampiran private (maks 15 MB)
const uploadDokumenPrivate = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB
  },
  fileFilter: (req, file, cb) => {
    if (!MIME_DOKUMEN_DAN_GAMBAR.includes(file.mimetype)) {
      return cb(
        new Error(
          "Format file tidak didukung. Gunakan PDF, Gambar (JPG/PNG/WEBP), atau dokumen Office."
        ),
        false
      );
    }
    cb(null, true);
  },
});

module.exports = {
  uploadGambarPublic,
  uploadDokumenPrivate,
};