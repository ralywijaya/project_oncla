const cloudinary = require("../config/Cloudinary.config");

// ==========================================
// 1. EKSTRAK PUBLIC_ID & RESOURCE_TYPE DARI URL
// ==========================================
const ekstrakInfoCloudinary = (fileUrl) => {
  if (!fileUrl || typeof fileUrl !== "string") return null;

  // 1. Deteksi tipe resource dari URL (image, video, atau raw)
  const matchTipe = fileUrl.match(/\/(image|video|raw)\/upload\//);
  if (!matchTipe) return null;

  const resourceType = matchTipe[1];

  // 2. Ambil path setelah "/upload/"
  const bagianSetelahUpload = fileUrl.split("/upload/")[1];
  if (!bagianSetelahUpload) return null;

  // 3. Hapus segmen versi (contoh: "v1712345678/") jika ada
  const tanpaVersi = bagianSetelahUpload.replace(/^v\d+\//, "");

  // 4. Decode karakter URL (contoh: "%20" menjadi spasi)
  const pathBersih = decodeURIComponent(tanpaVersi);

  // 5. Untuk tipe "raw" (DOCX, ZIP, PDF raw), ekstensi wajib disertakan di public_id.
  //    Untuk "image" dan "video", ekstensi harus dihapus.
  const publicId =
    resourceType === "raw"
      ? pathBersih
      : pathBersih.replace(/\.[^/.]+$/, "");

  return {
    publicId,
    resourceType,
  };
};

// ==========================================
// 2. HAPUS SATU FILE DI CLOUDINARY BERDASARKAN URL
// ==========================================
const hapusFileCloudinary = async (fileUrl) => {
  try {
    const infoFile = ekstrakInfoCloudinary(fileUrl);

    if (!infoFile) return;

    const hasil = await cloudinary.uploader.destroy(infoFile.publicId, {
      resource_type: infoFile.resourceType,
    });

    if (hasil.result !== "ok" && hasil.result !== "not found") {
      console.warn("Peringatan hapus Cloudinary:", hasil);
    }
  } catch (error) {
    console.error("Error hapusFileCloudinary:", error);
  }
};

// ==========================================
// 3. HAPUS BANYAK FILE DI CLOUDINARY SEKALIGUS
// ==========================================
const hapusBanyakFileCloudinary = async (daftarUrl = []) => {
  if (!Array.isArray(daftarUrl) || daftarUrl.length === 0) return;

  await Promise.all(
    daftarUrl
      .filter((url) => typeof url === "string" && url.trim())
      .map((url) => hapusFileCloudinary(url.trim()))
  );
};

module.exports = {
  ekstrakInfoCloudinary,
  hapusFileCloudinary,
  hapusBanyakFileCloudinary,
};