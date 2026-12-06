const cloudinary = require("../config/Cloudinary.config");
const prisma = require("../config/prisma.config");
require("dotenv").config();
const buatSignatureUpload = async (req, res) => {
  try {
    // 1. Validasi pengguna
    const id_pengguna = req.user?.id_pengguna;

    if (!id_pengguna) {
      return res.status(401).json({
        status: "error",
        message: "Silakan login terlebih dahulu",
      });
    }

    // 2. Validasi peran terbaru dari database
    const pengguna = await prisma.pengguna.findUnique({
      where: { id_pengguna },
      select: { peran: true },
    });

    if (!pengguna) {
      return res
        .status(401)
        .json({ status: "error", message: "Pengguna tidak ditemukan." });
    }

    // 3. Validasi konfigurasi
    const upload_preset = process.env.CLOUDINARY_UPLOAD_PRESET;
    const api_secret = process.env.CLOUDINARY_API_SECRET;

    if (!upload_preset || !api_secret) {
      return res.status(500).json({
        status: "error",
        message: "Konfigurasi Cloudinary belum lengkap",
      });
    }

    // 4. Timestamp
    const timestamp = Math.floor(Date.now() / 1000);
    // 4. Buat timestamp

    // DEBUG WAKTU SERVER
    // console.log("========== DEBUG CLOUDINARY ==========");
    // console.log("WAKTU SERVER:", new Date().toISOString());
    // console.log("TIMESTAMP:", timestamp);
    // console.log(
    //   "WAKTU SIGNATURE:",
    //   new Date(timestamp * 1000).toISOString()
    // );
    // console.log("UPLOAD PRESET:", upload_preset);
    // 5. Parameter signature
    const params = {
      timestamp,
      upload_preset,
    };

    // 6. Generate signature
    const signature = cloudinary.utils.api_sign_request(params, api_secret);

    // 7. Response
    return res.status(200).json({
      status: "success",
      data: {
        signature,
        timestamp,
        api_key: process.env.CLOUDINARY_API_KEY,
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        upload_preset,
      },
    });
  } catch (error) {
    console.error("CLOUDINARY SIGNATURE ERROR:", error);

    return res.status(500).json({
      status: "error",
      message: "Gagal membuat signature upload",
    });
  }
};

module.exports = {
  buatSignatureUpload,
};
