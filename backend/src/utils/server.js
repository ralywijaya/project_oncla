const express = require('express');
const cors = require('cors');
require("dotenv").config();

const middleware=require("../middlewares/AunthLoginMiddleware")
// const LoginGoogleRoute = require('../routes/LoginGoogle');
const getAllPengguna=require('../routes/Daftar')
const AunthLogin=require("../routes/Login")
const tambahUser=require('../routes/Daftar')
const TugasGuru=require("../routes/TugasGuru")
const KelasGuru=require("../routes/KelasGuru")
const KelasDetailGuru=require("../routes/KelasDetailGuru")
const MateriGuru=require("../routes/MateriKelasGuru")
const app = express();
const cloudinaryRoutes = require("../routes/Cloudinary");
const Profile=require("../routes/Profile")
const DashboardGuru = require("../routes/DashboardGuru");


//Murid
const KelasMurid = require("../routes/RouteMurid/KelasMurid");

// const port = 3000;
app.use(cors());
const PORT = process.env.DB_POR || 3000;
app.use(express.json());
app.use("/DaftarPengguna",getAllPengguna)
app.use("/tambahUser",tambahUser
)

console.log("========== CEK MIDDLEWARE ==========");
console.log("middleware:", typeof middleware);

console.log("========== CEK CLOUDINARY ROUTES ==========");
console.log("cloudinaryRoutes:", typeof cloudinaryRoutes);
// app.use('/login/google', LoginGoogleRoute);
app.use('/Login', AunthLogin);
app.use('/TugasGuru', middleware,TugasGuru);
app.use('/KelasGuru', middleware,KelasGuru);
app.use("/KelasGuru", KelasDetailGuru);
app.use("/MateriGuru", middleware, MateriGuru);
app.use("/Profile", Profile);
app.use("/api/cloudinary",middleware, cloudinaryRoutes);
app.use("/KelasMurid", KelasMurid);
app.use("/DashboardGuru", DashboardGuru);
//   // console.log(`Server berjalan di port ${port}`);
// });


//Murid
app.use("/KelasMurid", KelasMurid);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server berjalan di port ${PORT}`);
});

// untuk demo pastikan menggunakan url ini
// http://localhost:3000/user untuk get,dan post
// http://localhost:3000/user/:id untuk delete,put pastikan menggunakan req params untuk id
