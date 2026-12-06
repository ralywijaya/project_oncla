const express = require("express");
const router = express.Router();

const middleware = require("../../middlewares/AunthLoginMiddleware"); // sesuaikan path middleware JWT kamu
const {
  GabungKelas,
  AmbilKelasMurid,
} = require("../../controller/controllerMurid/KelasMurid");

// Route Kelas Murid (terproteksi JWT)
router.get("/", middleware, AmbilKelasMurid);
router.post("/GabungKelas", middleware, GabungKelas);

module.exports = router;
