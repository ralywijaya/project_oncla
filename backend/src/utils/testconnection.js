const {
  generateAccessToken,
  verifyAccessToken,
  generateRefreshToken,
  hashRefreshToken,
} = require("./Token");

const user = {
  id_pengguna: "123",
  email: "test@example.com",
  nama: "Tester",
  peran: "GURU",
};

const accessToken = generateAccessToken(user);
const refreshToken = generateRefreshToken();

console.log("Access Token:", accessToken);
console.log("Access Valid:", verifyAccessToken(accessToken));

console.log("Refresh Token:", refreshToken);
console.log("Refresh Hash:", hashRefreshToken(refreshToken));
