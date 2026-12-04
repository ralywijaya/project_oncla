const express = require("express");
const multer = require("multer");
const router = express.Router();

const middleware = require("../middlewares/AunthLoginMiddleware");

const {
  AmbilProfile,
  EditProfile,
  GantiEmail,
  GantiPassword,
  LupaPassword,
  ResetPasswordDariToken,
} = require("../controller/ProfileController");

const FORMAT_FOTO_VALID = ["image/jpeg", "image/png", "image/webp", "image/jpg"];

const uploadFoto = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // Maksimal 5 MB
  },
  fileFilter: (req, file, cb) => {
    if (!FORMAT_FOTO_VALID.includes(file.mimetype)) {
      return cb(new Error("Format foto harus berupa JPG, PNG, atau WEBP."));
    }
    return cb(null, true);
  },
}).fields([
  { name: "foto_profil", maxCount: 1 },
  { name: "foto", maxCount: 1 },
]);

const handleUploadFoto = (req, res, next) => {
  uploadFoto(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        message:
          err.code === "LIMIT_FILE_SIZE"
            ? "Ukuran foto maksimal 5 MB."
            : err.message || "Gagal memproses foto profil.",
      });
    }
    return next();
  });
};

// Route Publik (tanpa login untuk lupa password)
router.post("/LupaPassword", LupaPassword);
router.post("/ResetPassword", ResetPasswordDariToken);

// Route Terproteksi (wajib login / middleware JWT)
router.get("/", middleware, AmbilProfile);
router.put("/EditProfile", middleware, handleUploadFoto, EditProfile);
router.put("/GantiEmail", middleware, GantiEmail);
router.put("/GantiPassword", middleware, GantiPassword);

module.exports = router;