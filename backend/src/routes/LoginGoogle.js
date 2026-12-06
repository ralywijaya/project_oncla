const express = require("express");
const router = express.Router();

const { GoogleLogin } = require("../controller/GoogleController");

router.post("/", GoogleLogin);

module.exports = router;
