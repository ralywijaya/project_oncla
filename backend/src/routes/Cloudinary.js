const express = require("express");
const router = express.Router();

const {
  buatSignatureUpload,
} = require("../controller/CloudinaryController");



router.get(
  "/signature",
  
  buatSignatureUpload
);

module.exports = router;