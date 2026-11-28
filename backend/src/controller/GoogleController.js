
// const sendEmail = require("../utils/sendEmail");
// const { OAuth2Client } = require("google-auth-library");
// const jwt = require("jsonwebtoken");
// const prisma = require("../config/prisma.config");

// // const AppError = require("../config/AppError");
// // const asyncHandler = require("../config/AsynHandler");

// const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// // Verifikasi Google Token
// const verifyGoogleToken = async (token) => {
//   if (!token) {
//     throw new AppError("Google token tidak ditemukan", 400);
//   }

//   let ticket;

//   try {
//     ticket = await client.verifyIdToken({
//       idToken: token,
//       audience: process.env.GOOGLE_CLIENT_ID,
//     });
//   } catch {
//     throw new AppError("Google token tidak valid", 401);
//   }

//   const payload = ticket.getPayload();

//   if (!payload || !payload.email || !payload.email_verified) {
//     throw new AppError("Data akun Google tidak valid", 401);
//   }

//   return payload;
// };

// // Membuat JWT aplikasi
// const createToken = (user) => {
//   if (!process.env.JWT_SECRET) {
//     throw new AppError("Konfigurasi JWT belum tersedia", 500);
//   }

//   return jwt.sign(
//     {
//       id_pengguna: user.id_pengguna,
//       email: user.email,
//       nama: user.nama,
//       foto_profil: user.foto_profil,
//     },
//     process.env.JWT_SECRET,
//     {
//       expiresIn: "1d",
//     }
//   );
// };

// // Google Login
// const GoogleLogin = asyncHandler(async (req, res) => {
//   const { token } = req.body;

//   const payload = await verifyGoogleToken(token);

//   const { email, name, picture } = payload;

//   let user = await prisma.pengguna.findUnique({
//     where: { email },
//   });

//   if (!user) {
//     user = await prisma.pengguna.create({
//       data: {
//         email:email,
//         nama: name || email.split("@")[0],
//         foto_profil: picture || null,
//       },
//     });
//   }

//   // Email notifikasi tidak boleh menggagalkan login
//   try {
//     await sendEmail({
//       to: email,
//       subject: "Login berhasil",
//       html: `
//         <h2>Login berhasil</h2>
//         <p>Halo ${user.nama},</p>
//         <p>Kamu berhasil login menggunakan akun Google.</p>
//         <p>Email: ${email}</p>
//         <p>Selamat datang di aplikasi kami.</p>
//       `,
//     });
//   } catch (error) {
//     console.error("Email notifikasi gagal:", error.message);
//   }

//   const jwtToken = createToken(user);

//   return res.status(200).json({
//     success: true,
//     message: "Google login berhasil",
//     token: jwtToken,
//     user: {
//       id_pengguna: user.id_pengguna,
//       email: user.email,
//       nama: user.nama,
//       foto_profil: user.foto_profil,
//     },
//   });
// });

// // Tambah Email Google ke akun yang sudah login
// const TambahEmail = asyncHandler(async (req, res) => {
//   const { id_pengguna } = req.user;
//   const { token } = req.body;

//   if (!id_pengguna) {
//     throw new AppError("Pengguna tidak ditemukan", 401);
//   }

//   const payload = await verifyGoogleToken(token);

//   const { email, name } = payload;

//   // Cek apakah email sudah digunakan akun lain
//   const emailSudahAda = await prisma.pengguna.findFirst({
//     where: {
//       email,
//       NOT: {
//         id_pengguna,
//       },
//     },
//   });

//   if (emailSudahAda) {
//     throw new AppError(
//       "Email Google sudah digunakan oleh akun lain",
//       409
//     );
//   }

//   // Simpan email Google ke akun pengguna
//   const user = await prisma.pengguna.update({
//     where: {
//       id_pengguna,
//     },
//     data: {
//       user_email: email,
//     },
//   });

//   // Kirim notifikasi email
//   try {
//     await sendEmail({
//       to: email,
//       subject: "Email Google berhasil ditambahkan",
//       html: `
//         <h2>Email Google berhasil ditambahkan</h2>
//         <p>Halo ${name || user.nama},</p>
//         <p>Email Google berhasil dihubungkan ke akun kamu.</p>
//         <p>Email: ${email}</p>
//       `,
//     });
//   } catch (error) {
//     console.error("Email notifikasi gagal:", error.message);
//   }

//   return res.status(200).json({
//     success: true,
//     message: "Email Google berhasil ditambahkan",
//     user: {
//       id_pengguna: user.id_pengguna,
//       email: user.email,
//       user_email: user.user_email,
//       nama: user.nama,
//       foto_profil: user.foto_profil,
//     },
//   });
// });

// module.exports = {
//   GoogleLogin,
//   TambahEmail,
// };
