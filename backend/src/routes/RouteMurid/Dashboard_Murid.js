const express = require("express");
const router = express.Router();

const middleware = require("../../middlewares/AunthLoginMiddleware");
const {
  AmbilDashboardMurid,
} = require("../../controller/controllerMurid/DashboardMurid");

// Ambil seluruh data ringkasan & aktivitas Dashboard Murid
router.get("/", middleware, AmbilDashboardMurid);

module.exports = router;
