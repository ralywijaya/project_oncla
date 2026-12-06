const express = require("express");
const router = express.Router();

const {
  getAllPengguna,
  tambahUser,
} = require("../controller/DaftarController");

router.get("/", getAllPengguna);
router.post("/", tambahUser);

module.exports = router;
