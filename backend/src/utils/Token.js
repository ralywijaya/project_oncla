
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
require("dotenv").config();
// Membuat Access Token
const generateAccessToken = (user) => {
  return jwt.sign(
    {
    id_pengguna: user.id_pengguna,
        email: user.email,
        nama: user.nama,
        foto_profil: user.foto_profil,
        peran:user.peran
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "15m",
      issuer: "oncla-api",
      audience: "oncla-client",
    }
  );
};

// Memverifikasi Access Token
const verifyAccessToken = (token) => {
  return jwt.verify(
    token,
  process.env.JWT_SECRET,
    {
      issuer: "oncla-api",
      audience: "oncla-client",
    }
  );
};

// Membuat Refresh Token acak
const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString("hex");
};

// Hash Refresh Token menggunakan SHA-256
const hashRefreshToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

module.exports = {
  generateAccessToken,
  verifyAccessToken,
  generateRefreshToken,
  hashRefreshToken,
};
