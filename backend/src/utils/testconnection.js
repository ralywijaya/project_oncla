const prisma=require('../config/prisma.config')


async function testConnection() {
  try {
    await prisma.$connect();

    console.log("Berhasil terhubung ke database MySQL!");

    const tables = await prisma.$queryRaw`
      SHOW TABLES
    `;

    console.log("Daftar tabel:", tables);
  } catch (error) {
    console.error("Koneksi database gagal:", error);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();