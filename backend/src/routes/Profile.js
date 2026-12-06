const express = require("express");
const router = express.Router();

const middleware = require("../middlewares/AunthLoginMiddleware"); // sesuaikan path middleware JWT kamu

const {
  AmbilProfile,
  EditProfile,
  GantiEmail,
  GantiPassword,
  LupaPassword,
  VerifikasiOtpPassword,
  ResetPasswordBaru,
} = require("../controller/ProfileController");

// Route Publik (tanpa login untuk lupa password)
router.post("/LupaPassword", LupaPassword);

router.post("/VerifikasiOtp", VerifikasiOtpPassword);
router.post("/ResetPassword", ResetPasswordBaru);
// Route Terproteksi (wajib login / middleware JWT)
router.get("/", middleware, AmbilProfile);
router.put("/EditProfile", middleware, EditProfile);
router.put("/GantiEmail", middleware, GantiEmail);
router.put("/GantiPassword", middleware, GantiPassword);

module.exports = router;
