const express = require("express");
const router = express.Router();

const middleware = require("../middlewares/AunthLoginMiddleware"); // sesuaikan path middleware JWT kamu
const { AmbilDashboardGuru } = require("../controller/DashBoardGuruController");

// Route Dashboard Guru
router.get("/", middleware, AmbilDashboardGuru);

module.exports = router;
