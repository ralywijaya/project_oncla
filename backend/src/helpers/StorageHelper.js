const path = require("path");
const { randomUUID } = require("crypto");
const {
  supabase,
  BUCKET_PUBLIC,
  BUCKET_PRIVATE,
} = require("../config/Supabase.config");

// Membuat nama file unik & aman dari karakter aneh
const buatNamaFileUnik = (originalName) => {
  const ekstensi = path.extname(originalName).toLowerCase();
  return `${randomUUID()}${ekstensi}`;
};

// ==========================================
// 1. UPLOAD KE BUCKET PUBLIC (oncla_public_assets)
// ==========================================
const uploadFilePublic = async (file, folder = "umum") => {
  if (!file) throw new Error("File tidak ditemukan.");

  const filePath = `${folder}/${buatNamaFileUnik(file.originalname)}`;

  const { error } = await supabase.storage
    .from(BUCKET_PUBLIC)
    .upload(filePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) {
    throw new Error(`Gagal upload file publik: ${error.message}`);
  }

  const { data } = supabase.storage.from(BUCKET_PUBLIC).getPublicUrl(filePath);

  return {
    path: filePath,
    url: data.publicUrl,
  };
};

// ==========================================
// 2. UPLOAD KE BUCKET PRIVATE (oncla_user_files)
// ==========================================
const uploadFilePrivate = async (file, folder = "dokumen") => {
  if (!file) throw new Error("File tidak ditemukan.");

  const filePath = `${folder}/${buatNamaFileUnik(file.originalname)}`;

  const { error } = await supabase.storage
    .from(BUCKET_PRIVATE)
    .upload(filePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) {
    throw new Error(`Gagal upload file privat: ${error.message}`);
  }

  // Untuk bucket private, simpan path-nya di database (bukan public URL)
  return {
    path: filePath,
    nama_asli: file.originalname,
    jenis_file: file.mimetype,
    ukuran_file: file.size,
  };
};

// ==========================================
// 3. BUAT SIGNED URL UNTUK FILE PRIVATE
// ==========================================
const buatSignedUrlPrivate = async (filePath, durasiDetik = 3600) => {
  if (!filePath) return null;

  const { data, error } = await supabase.storage
    .from(BUCKET_PRIVATE)
    .createSignedUrl(filePath, durasiDetik);

  if (error) {
    console.error("Gagal membuat signed URL:", error.message);
    return null;
  }

  return data.signedUrl;
};

// ==========================================
// 4. HAPUS SATU / BANYAK FILE DARI STORAGE
// ==========================================
const hapusFileStorage = async (bucketName, filePathOrUrl) => {
  if (!filePathOrUrl) return;

  // Jika yang disimpan berupa URL publik penuh, ekstrak path relatifnya
  let cleanPath = filePathOrUrl;
  const marker = `/object/public/${bucketName}/`;
  if (filePathOrUrl.includes(marker)) {
    cleanPath = filePathOrUrl.split(marker)[1];
  }

  const { error } = await supabase.storage.from(bucketName).remove([cleanPath]);

  if (error) {
    console.error(`Gagal menghapus file (${cleanPath}):`, error.message);
  }
};

const hapusBanyakFileStorage = async (bucketName, daftarPath = []) => {
  const validPaths = daftarPath.filter(Boolean);
  if (validPaths.length === 0) return;

  const { error } = await supabase.storage.from(bucketName).remove(validPaths);

  if (error) {
    console.error("Gagal menghapus banyak file:", error.message);
  }
};

module.exports = {
  uploadFilePublic,
  uploadFilePrivate,
  buatSignedUrlPrivate,
  hapusFileStorage,
  hapusBanyakFileStorage,
};