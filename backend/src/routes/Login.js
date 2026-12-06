const express = require("express");
const router = express.Router();

const { AunthLogin } = require("../controller/LoginAuthController");

router.post("/", AunthLogin);

module.exports = router;
