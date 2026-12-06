const express = require("express");
const router = express.Router();

const { Logout, HapusCookie } = require("../controller/LogoutController");

router.post("/HapusCookieLogout", Logout);
router.post("/HapusCookie", HapusCookie);

module.exports = router;
