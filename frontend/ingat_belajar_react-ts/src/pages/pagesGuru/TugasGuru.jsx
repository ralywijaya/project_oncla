
// import { useState } from "react";

// import {
//   useAmbilTugas,
//   useAmbilKelasTugas,
//   useBuatTugas,
//   useEditTugas,
// } from "../../costomHook/TugasGuru";

// import { uploadFileCloudinary } from "../../config/Cloudinary.Config";

// // ==========================================
// // KONFIGURASI
// // ==========================================

// const jenisTugas = [
//   "Kuis",
//   "Esai",
//   "Jawaban Teks",
//   "Berkas",
// ];

// const formKosong = {
//   judul: "",
//   deskripsi: "",
//   jenis_tugas: "",
//   link_kuis: "",
//   tenggat_waktu: "",
//   penerima: [],
//   lampiran: [],
//   fileLama: [],
//   hapus_file: [],
// };

// // ==========================================
// // HELPER
// // ==========================================

// const formatTanggal = (tanggal) => {
//   if (!tanggal) return "-";

//   return new Date(tanggal).toLocaleString("id-ID", {
//     dateStyle: "medium",
//     timeStyle: "short",
//   });
// };

// const formatTanggalInput = (tanggal) => {
//   if (!tanggal) return "";

//   const date = new Date(tanggal);

//   const offset = date.getTimezoneOffset() * 60000;

//   return new Date(date.getTime() - offset)
//     .toISOString()
//     .slice(0, 16);
// };

// const getErrorMessage = (error) => {
//   return (
//     error?.response?.data?.message ||
//     error?.message ||
//     "Terjadi kesalahan. Silakan coba kembali."
//   );
// };

// // ==========================================
// // KOMPONEN UTAMA
// // ==========================================

// function TugasGuru() {
//   // ----------------------------------------
//   // STATE
//   // ----------------------------------------

//   const [form, setForm] = useState(formKosong);

//   const [error, setError] = useState({});

//   const [pesanError, setPesanError] = useState("");

//   const [formTerbuka, setFormTerbuka] = useState(false);

//   const [dropdownKelas, setDropdownKelas] = useState(false);

//   const [tugasDetail, setTugasDetail] = useState(null);

//   const [tugasEdit, setTugasEdit] = useState(null);

//   // ----------------------------------------
//   // REACT QUERY
//   // ----------------------------------------

//   const {
//     data: responseTugas,
//     isLoading: loadingTugas,
//     isError: errorTugas,
//     error: kesalahanTugas,
//     refetch: refetchTugas,
//   } = useAmbilTugas();

// const {
//   kelas: daftarKelas,
//   isLoading: loadingKelas,
//   isError: errorKelas,
//   error: kesalahanKelas,
//   refetch: refetchKelas,
// } = useAmbilKelasTugas();
//   const buatMutation = useBuatTugas();

//   const editMutation = useEditTugas();

//   const loading =
//     buatMutation.isPending ||
//     editMutation.isPending;

//   // ----------------------------------------
//   // DATA
//   // ----------------------------------------

//   const daftarTugas = responseTugas?.data || [];


//   // ----------------------------------------
//   // HELPER FORM
//   // ----------------------------------------

//   const ubahForm = (name, value) => {
//     setForm((prev) => ({
//       ...prev,
//       [name]: value,
//     }));

//     setError((prev) => ({
//       ...prev,
//       [name]: "",
//     }));

//     setPesanError("");
//   };

//   // ----------------------------------------
//   // PILIH KELAS
//   // ----------------------------------------

//   const handlePilihKelas = (id_kelas) => {
//     setForm((prev) => {
//       const sudahDipilih = prev.penerima.includes(id_kelas);

//       return {
//         ...prev,

//         penerima: sudahDipilih
//           ? prev.penerima.filter((id) => id !== id_kelas)
//           : [...prev.penerima, id_kelas],
//       };
//     });

//     setError((prev) => ({
//       ...prev,
//       penerima: "",
//     }));
//   };

//   // ----------------------------------------
//   // PILIH FILE BARU
//   // ----------------------------------------

//   const handleLampiran = (e) => {
//     const files = Array.from(e.target.files || []);

//     const jumlahSekarang =
//       form.fileLama.length +
//       form.lampiran.length;

//     if (jumlahSekarang + files.length > 5) {
//       setPesanError("Maksimal 5 file lampiran.");
//       e.target.value = "";
//       return;
//     }

//     const formatDiizinkan = [
//       "pdf",
//       "jpg",
//       "jpeg",
//       "png",
//       "doc",
//       "docx",
//     ];

//     const fileValid = [];

//     for (const file of files) {
//       const format = file.name.split(".").pop().toLowerCase();

//       if (!formatDiizinkan.includes(format)) {
//         setPesanError(
//           `${file.name}: format file tidak diizinkan.`
//         );
//         e.target.value = "";
//         return;
//       }

//       if (file.size > 10 * 1024 * 1024) {
//         setPesanError(
//           `${file.name}: ukuran file maksimal 10 MB.`
//         );
//         e.target.value = "";
//         return;
//       }

//       fileValid.push(file);
//     }

//     setForm((prev) => ({
//       ...prev,
//       lampiran: [...prev.lampiran, ...fileValid],
//     }));

//     setPesanError("");
//     e.target.value = "";
//   };

//   // ----------------------------------------
//   // HAPUS FILE BARU
//   // ----------------------------------------

//   const hapusLampiranBaru = (index) => {
//     setForm((prev) => ({
//       ...prev,

//       lampiran: prev.lampiran.filter(
//         (_, i) => i !== index
//       ),
//     }));
//   };

//   // ----------------------------------------
//   // HAPUS FILE LAMA
//   // ----------------------------------------

//   const hapusLampiranLama = (id_file) => {
//     setForm((prev) => ({
//       ...prev,

//       fileLama: prev.fileLama.filter(
//         (file) => file.id_file !== id_file
//       ),

//       hapus_file: [
//         ...prev.hapus_file,
//         id_file,
//       ],
//     }));
//   };

//   // ----------------------------------------
//   // VALIDASI FORM
//   // ----------------------------------------

//   const validasiForm = () => {
//     const errorBaru = {};

//     if (!form.judul.trim()) {
//       errorBaru.judul = "Judul tugas wajib diisi.";
//     } else if (form.judul.trim().length > 150) {
//       errorBaru.judul = "Judul maksimal 150 karakter.";
//     }

//     if (!form.deskripsi.trim()) {
//       errorBaru.deskripsi = "Deskripsi wajib diisi.";
//     }

//     if (!jenisTugas.includes(form.jenis_tugas)) {
//       errorBaru.jenis_tugas = "Pilih jenis tugas.";
//     }

//     if (
//       form.jenis_tugas === "Esai" &&
//       !form.link_kuis.trim()
//     ) {
//       errorBaru.link_kuis = "Link wajib diisi untuk Esai.";
//     }

//     if (form.link_kuis.trim()) {
//       try {
//         const url = new URL(form.link_kuis.trim());

//         if (!["http:", "https:"].includes(url.protocol)) {
//           throw new Error();
//         }
//       } catch {
//         errorBaru.link_kuis = "Format link tidak valid.";
//       }
//     }

//     if (form.penerima.length === 0) {
//       errorBaru.penerima = "Pilih minimal satu kelas.";
//     }

//     const jumlahFile =
//       form.fileLama.length +
//       form.lampiran.length;

//     if (jumlahFile > 5) {
//       errorBaru.lampiran = "Maksimal 5 file.";
//     }

//     if (form.tenggat_waktu) {
//       const tanggal = new Date(form.tenggat_waktu);

//       if (
//         Number.isNaN(tanggal.getTime()) ||
//         tanggal <= new Date()
//       ) {
//         errorBaru.tenggat_waktu =
//           "Tenggat harus berada di masa depan.";
//       }
//     }

//     setError(errorBaru);

//     return Object.keys(errorBaru).length === 0;
//   };

//   // ----------------------------------------
//   // RESET FORM
//   // ----------------------------------------

//   const resetForm = () => {
//     setForm(formKosong);
//     setError({});
//     setPesanError("");
//     setFormTerbuka(false);
//     setDropdownKelas(false);
//     setTugasEdit(null);
//   };

//   // ----------------------------------------
//   // BUKA FORM BUAT
//   // ----------------------------------------

//   const bukaForm = () => {
//     setForm(formKosong);
//     setError({});
//     setPesanError("");
//     setTugasEdit(null);
//     setFormTerbuka(true);
//   };

//   // ----------------------------------------
//   // BUKA FORM EDIT
//   // ----------------------------------------

//   const bukaEdit = (tugas) => {
//     // Tugas yang sudah digunakan siswa tidak boleh
//     // diubah struktur dan lampirannya.
//     const sudahDigunakan =
//       (tugas._count?.pengumpulan_tugas || 0) > 0 ||
//       (tugas._count?.percobaan_kuis || 0) > 0;

//     setTugasEdit(tugas);

//     setForm({
//       judul: tugas.judul || "",
//       deskripsi: tugas.deskripsi || "",

//       jenis_tugas: tugas.jenis_tugas || "",

//       link_kuis: tugas.link_kuis?.url_kuis || "",

//       tenggat_waktu: formatTanggalInput(
//         tugas.tenggat_waktu
//       ),

//       penerima: sudahDigunakan
//         ? []
//         : (tugas.sasaran_tugas || [])
//             .map((item) => item.id_kelas)
//             .filter(Boolean),

//       lampiran: [],

//       fileLama: sudahDigunakan
//         ? []
//         : [...(tugas.file_tugas || [])],

//       hapus_file: [],
//     });

//     setError({});
//     setPesanError("");
//     setFormTerbuka(true);
//     setDropdownKelas(false);
//   };

//   // ----------------------------------------
//   // UPLOAD FILE CLOUDINARY
//   // ----------------------------------------

//   const uploadLampiran = async () => {
//     const fileTugas = [];

//     for (const file of form.lampiran) {
//       const hasil = await uploadFileCloudinary(file);

//       const metadata = hasil?.data || hasil;

//       if (!metadata?.public_id) {
//         throw new Error(
//           `Upload ${file.name} gagal: public_id tidak ditemukan.`
//         );
//       }

//       fileTugas.push({
//         public_id: metadata.public_id,
//         resource_type:
//           metadata.resource_type ||
//           (file.type.startsWith("image/") ? "image" : "raw"),
//         nama_file: file.name,
//       });
//     }

//     return fileTugas;
//   };

//   // ----------------------------------------
//   // SUBMIT FORM
//   // ----------------------------------------

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (loading) return;

//     if (!validasiForm()) return;

//     setPesanError("");

//     try {
//       // Upload file baru jika ada
//       const fileTugas = await uploadLampiran();

//       const dataTugas = {
//         judul: form.judul.trim(),

//         deskripsi: form.deskripsi.trim(),

//         jenis_tugas: form.jenis_tugas,

//         link_kuis: form.link_kuis.trim(),

//         tenggat_waktu: form.tenggat_waktu
//           ? new Date(form.tenggat_waktu).toISOString()
//           : null,

//         penerima: form.penerima,

//         file_tugas: fileTugas,
//       };

//       if (tugasEdit) {
//         // Edit tugas
//         await editMutation.mutateAsync({
//           id_tugas: tugasEdit.id_tugas,

//           data: {
//             ...dataTugas,
//             hapus_file: form.hapus_file,
//           },
//         });
//       } else {
//         // Buat tugas
//         await buatMutation.mutateAsync(dataTugas);
//       }

//       resetForm();

//       setTugasDetail(null);

//     } catch (err) {
//       setPesanError(getErrorMessage(err));
//     }
//   };

//   // ----------------------------------------
//   // NAMA KELAS
//   // ----------------------------------------

//   const getNamaKelas = (tugas) => {
//     return (tugas.sasaran_tugas || [])
//       .map((item) => item.kelas?.nama_kelas)
//       .filter(Boolean);
//   };

//   // ----------------------------------------
//   // DETAIL TUGAS
//   // ----------------------------------------

//   const handleDetail = (tugas) => {
//     setTugasDetail(tugas);
//   };

//   // ==========================================
//   // RENDER
//   // ==========================================

//   return (
//     <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

//       <div className="mx-auto max-w-7xl">

//         {/* HEADER */}

//         <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

//           <div>
//             <h1 className="text-2xl font-bold text-gray-900">
//               Tugas
//             </h1>

//             <p className="mt-1 text-sm text-gray-500">
//               Kelola dan buat tugas untuk kelas yang kamu ajar.
//             </p>
//           </div>

//           <button
//             type="button"
//             onClick={bukaForm}
//             className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
//           >
//             + Buat Tugas
//           </button>

//         </div>

//         {/* ================================= */}
//         {/* FORM BUAT / EDIT */}
//         {/* ================================= */}

//         {formTerbuka && (

//           <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

//             <div className="mb-6 flex items-center justify-between border-b pb-4">

//               <div>
//                 <h2 className="text-lg font-semibold text-gray-900">
//                   {tugasEdit ? "Edit Tugas" : "Buat Tugas Baru"}
//                 </h2>

//                 <p className="mt-1 text-sm text-gray-500">
//                   Lengkapi informasi tugas.
//                 </p>
//               </div>

//               <button
//                 type="button"
//                 onClick={resetForm}
//                 disabled={loading}
//                 className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
//               >
//                 ✕
//               </button>

//             </div>

//             <form onSubmit={handleSubmit} className="space-y-5">

//               {/* JUDUL */}

//               <div>
//                 <label className="mb-2 block text-sm font-medium text-gray-700">
//                   Judul Tugas *
//                 </label>

//                 <input
//                   type="text"
//                   maxLength={150}
//                   value={form.judul}
//                   onChange={(e) =>
//                     ubahForm("judul", e.target.value)
//                   }
//                   disabled={loading}
//                   placeholder="Masukkan judul tugas"
//                   className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none ${
//                     error.judul
//                       ? "border-red-500"
//                       : "border-gray-300 focus:border-blue-500"
//                   }`}
//                 />

//                 {error.judul && (
//                   <p className="mt-1 text-xs text-red-600">
//                     {error.judul}
//                   </p>
//                 )}
//               </div>

//               {/* DESKRIPSI */}

//               <div>
//                 <label className="mb-2 block text-sm font-medium text-gray-700">
//                   Deskripsi *
//                 </label>

//                 <textarea
//                   rows={4}
//                   value={form.deskripsi}
//                   onChange={(e) =>
//                     ubahForm("deskripsi", e.target.value)
//                   }
//                   disabled={loading}
//                   placeholder="Tuliskan deskripsi tugas"
//                   className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none ${
//                     error.deskripsi
//                       ? "border-red-500"
//                       : "border-gray-300"
//                   }`}
//                 />

//                 {error.deskripsi && (
//                   <p className="mt-1 text-xs text-red-600">
//                     {error.deskripsi}
//                   </p>
//                 )}
//               </div>

//               {/* JENIS TUGAS */}

//               <div>
//                 <label className="mb-2 block text-sm font-medium text-gray-700">
//                   Jenis Tugas *
//                 </label>

//                 <select
//                   value={form.jenis_tugas}
//                   onChange={(e) =>
//                     ubahForm("jenis_tugas", e.target.value)
//                   }
//                   disabled={loading || Boolean(
//                     tugasEdit &&
//                     ((tugasEdit._count?.pengumpulan_tugas || 0) > 0 ||
//                      (tugasEdit._count?.percobaan_kuis || 0) > 0)
//                   )}
//                   className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
//                 >
//                   <option value="">Pilih jenis tugas</option>

//                   {jenisTugas.map((jenis) => (
//                     <option key={jenis} value={jenis}>
//                       {jenis}
//                     </option>
//                   ))}
//                 </select>

//                 {error.jenis_tugas && (
//                   <p className="mt-1 text-xs text-red-600">
//                     {error.jenis_tugas}
//                   </p>
//                 )}
//               </div>

//               {/* LINK */}

//               {form.jenis_tugas && (

//                 <div>
//                   <label className="mb-2 block text-sm font-medium text-gray-700">
//                     Link Tugas {form.jenis_tugas === "Esai" ? "*" : "(Opsional)"}
//                   </label>

//                   <input
//                     type="url"
//                     value={form.link_kuis}
//                     onChange={(e) =>
//                       ubahForm("link_kuis", e.target.value)
//                     }
//                     disabled={loading || Boolean(
//                       tugasEdit &&
//                       ((tugasEdit._count?.pengumpulan_tugas || 0) > 0 ||
//                        (tugasEdit._count?.percobaan_kuis || 0) > 0)
//                     )}
//                     placeholder="https://contoh.com"
//                     className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
//                   />

//                   {error.link_kuis && (
//                     <p className="mt-1 text-xs text-red-600">
//                       {error.link_kuis}
//                     </p>
//                   )}
//                 </div>

//               )}

//               {/* TENGGAT */}

//               <div>
//                 <label className="mb-2 block text-sm font-medium text-gray-700">
//                   Batas Waktu
//                 </label>

//                 <input
//                   type="datetime-local"
//                   value={form.tenggat_waktu}
//                   onChange={(e) =>
//                     ubahForm("tenggat_waktu", e.target.value)
//                   }
//                   disabled={loading}
//                   className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
//                 />

//                 {error.tenggat_waktu && (
//                   <p className="mt-1 text-xs text-red-600">
//                     {error.tenggat_waktu}
//                   </p>
//                 )}
//               </div>

//               {/* PENERIMA */}

//               <div>
//                 <label className="mb-2 block text-sm font-medium text-gray-700">
//                   Penerima / Kelas *
//                 </label>

//                 <button
//                   type="button"
//                   onClick={() => setDropdownKelas(!dropdownKelas)}
//                   disabled={loading || Boolean(
//                     tugasEdit &&
//                     ((tugasEdit._count?.pengumpulan_tugas || 0) > 0 ||
//                      (tugasEdit._count?.percobaan_kuis || 0) > 0)
//                   )}
//                   className="flex w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
//                 >
//                   <span>
//                     {form.penerima.length > 0
//                       ? `${form.penerima.length} kelas dipilih`
//                       : "Pilih kelas penerima"}
//                   </span>

//                   <span>⌄</span>
//                 </button>

//              {dropdownKelas && (
//   <div className="mt-2 rounded-lg border border-gray-200 bg-white p-3">

//     {loadingKelas ? (
//       <p className="text-sm text-gray-500">
//         Memuat kelas...
//       </p>
//     ) : errorKelas ? (
//       <div className="text-sm text-red-600">
//         <p>{getErrorMessage(kesalahanKelas)}</p>

//         <button
//           type="button"
//           onClick={() => refetchKelas()}
//           className="mt-2 text-blue-600 underline"
//         >
//           Coba lagi
//         </button>
//       </div>
//     ) : daftarKelas.length === 0 ? (
//       <p className="text-sm text-gray-500">
//         Kamu belum memiliki kelas.
//       </p>
//     ) : (
//       daftarKelas.map((kelas) => (
//         <label
//           key={kelas.id_kelas}
//           className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm hover:bg-blue-50"
//         >
//           <input
//             type="checkbox"
//             checked={form.penerima.includes(kelas.id_kelas)}
//             onChange={() => handlePilihKelas(kelas.id_kelas)}
//             disabled={loading}
//           />

//           <span>{kelas.nama_kelas}</span>
//         </label>
//       ))
//     )}

//   </div>
// )}

//                 {form.penerima.length > 0 && (

//                   <div className="mt-3 flex flex-wrap gap-2">

//                     {daftarKelas
//                       .filter((kelas) =>
//                         form.penerima.includes(kelas.id_kelas)
//                       )
//                       .map((kelas) => (

//                         <span
//                           key={kelas.id_kelas}
//                           className="rounded-md bg-blue-50 px-2.5 py-1 text-xs text-blue-700"
//                         >
//                           {kelas.nama_kelas}
//                         </span>

//                       ))}

//                   </div>

//                 )}

//                 {error.penerima && (
//                   <p className="mt-1 text-xs text-red-600">
//                     {error.penerima}
//                   </p>
//                 )}
//               </div>

//               {/* FILE LAMA */}

//               {form.fileLama.length > 0 && (

//                 <div>
//                   <label className="mb-2 block text-sm font-medium text-gray-700">
//                     Lampiran Saat Ini
//                   </label>

//                   <div className="space-y-2">

//                     {form.fileLama.map((file) => (

//                       <div
//                         key={file.id_file}
//                         className="flex items-center justify-between rounded-lg border border-gray-200 p-3"
//                       >

//                         <a
//                           href={file.alamat_file}
//                           target="_blank"
//                           rel="noreferrer"
//                           className="min-w-0 truncate text-sm text-blue-600 hover:underline"
//                         >
//                           {file.nama_file}
//                         </a>

//                         <button
//                           type="button"
//                           onClick={() =>
//                             hapusLampiranLama(file.id_file)
//                           }
//                           disabled={loading}
//                           className="ml-3 text-sm text-red-600"
//                         >
//                           Hapus
//                         </button>

//                       </div>

//                     ))}

//                   </div>
//                 </div>

//               )}

//               {/* FILE BARU */}

//               <div>
//                 <label className="mb-2 block text-sm font-medium text-gray-700">
//                   Tambah Lampiran
//                 </label>

//                 <input
//                   type="file"
//                   multiple
//                   accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
//                   onChange={handleLampiran}
//                   disabled={loading}
//                   className="block w-full cursor-pointer rounded-lg border border-gray-300 bg-gray-50 text-sm file:mr-4 file:border-0 file:bg-blue-50 file:px-4 file:py-2.5 file:font-medium file:text-blue-700"
//                 />

//                 <p className="mt-1 text-xs text-gray-400">
//                   Maksimal 5 file keseluruhan, masing-masing 10 MB.
//                 </p>

//                 {form.lampiran.length > 0 && (

//                   <div className="mt-3 space-y-2">

//                     {form.lampiran.map((file, index) => (

//                       <div
//                         key={`${file.name}-${index}`}
//                         className="flex items-center justify-between rounded-lg border border-gray-200 p-3"
//                       >

//                         <div className="min-w-0">

//                           <p className="truncate text-sm font-medium text-gray-700">
//                             {file.name}
//                           </p>

//                           <p className="text-xs text-gray-400">
//                             {(file.size / 1024 / 1024).toFixed(2)} MB
//                           </p>

//                         </div>

//                         <button
//                           type="button"
//                           onClick={() => hapusLampiranBaru(index)}
//                           disabled={loading}
//                           className="ml-3 text-sm text-red-600"
//                         >
//                           Hapus
//                         </button>

//                       </div>

//                     ))}

//                   </div>

//                 )}
//               </div>

//               {/* ERROR */}

//               {pesanError && (

//                 <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
//                   {pesanError}
//                 </div>

//               )}

//               {/* BUTTON */}

//               <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">

//                 <button
//                   type="button"
//                   onClick={resetForm}
//                   disabled={loading}
//                   className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
//                 >
//                   Batal
//                 </button>

//                 <button
//                   type="submit"
//                   disabled={loading || loadingKelas}
//                   className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
//                 >
//                   {loading
//                     ? "Menyimpan..."
//                     : tugasEdit
//                       ? "Simpan Perubahan"
//                       : "Buat Tugas"}
//                 </button>

//               </div>

//             </form>

//           </div>

//         )}

//         {/* ================================= */}
//         {/* DAFTAR TUGAS */}
//         {/* ================================= */}

//         <div className="rounded-xl border border-gray-200 bg-white shadow-sm">

//           <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center">

//             <div>
//               <h2 className="font-semibold text-gray-900">
//                 Daftar Tugas
//               </h2>

//               <p className="mt-1 text-sm text-gray-500">
//                 Semua tugas yang telah kamu buat.
//               </p>
//             </div>

//             <button
//               type="button"
//               onClick={() => refetchTugas()}
//               className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
//             >
//               Muat Ulang
//             </button>

//           </div>

//           {loadingTugas ? (

//             <div className="py-14 text-center text-sm text-gray-500">
//               Memuat daftar tugas...
//             </div>

//           ) : errorTugas ? (

//             <div className="px-5 py-14 text-center">

//               <p className="text-sm text-red-600">
//                 {getErrorMessage(kesalahanTugas)}
//               </p>

//               <button
//                 onClick={() => refetchTugas()}
//                 className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm text-white"
//               >
//                 Coba Lagi
//               </button>

//             </div>

//           ) : daftarTugas.length === 0 ? (

//             <div className="flex flex-col items-center justify-center px-5 py-14 text-center">

//               <h3 className="font-semibold text-gray-800">
//                 Belum Ada Tugas
//               </h3>

//               <p className="mt-1 text-sm text-gray-500">
//                 Tugas yang kamu buat akan ditampilkan di sini.
//               </p>

//               <button
//                 type="button"
//                 onClick={bukaForm}
//                 className="mt-5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white"
//               >
//                 Buat Tugas Pertama
//               </button>

//             </div>

//           ) : (

//             <div className="divide-y divide-gray-100">

//               {daftarTugas.map((tugas) => (

//                 <div
//                   key={tugas.id_tugas}
//                   className="px-5 py-5"
//                 >

//                   <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">

//                     {/* INFORMASI CARD */}

//                     <div className="min-w-0 flex-1">

//                       <div className="flex flex-wrap items-center gap-2">

//                         <h3 className="font-semibold text-gray-900">
//                           {tugas.judul}
//                         </h3>

//                         <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs text-blue-700">
//                           {tugas.jenis_tugas}
//                         </span>

//                         <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
//                           {tugas.status || "DRAF"}
//                         </span>

//                       </div>

//                       <p className="mt-2 line-clamp-2 text-sm text-gray-500">
//                         {tugas.deskripsi}
//                       </p>

//                       {/* DETAIL SINGKAT */}

//                       <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-gray-500 sm:grid-cols-2">

//                         <p>
//                           <span className="font-medium text-gray-700">
//                             Dibuat:
//                           </span>{" "}
//                           {formatTanggal(tugas.dibuat_pada)}
//                         </p>

//                         <p>
//                           <span className="font-medium text-gray-700">
//                             Tenggat:
//                           </span>{" "}
//                           {formatTanggal(tugas.tenggat_waktu)}
//                         </p>

//                         <p>
//                           <span className="font-medium text-gray-700">
//                             Lampiran:
//                           </span>{" "}
//                           {tugas.file_tugas?.length || 0} file
//                         </p>

//                         <p>
//                           <span className="font-medium text-gray-700">
//                             Penerima:
//                           </span>{" "}
//                           {tugas.sasaran_tugas?.length || 0} kelas
//                         </p>

//                       </div>

//                       {/* KELAS */}

//                       <div className="mt-3 flex flex-wrap gap-2">

//                         {getNamaKelas(tugas).map((nama, index) => (

//                           <span
//                             key={`${tugas.id_tugas}-${index}`}
//                             className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-600"
//                           >
//                             {nama}
//                           </span>

//                         ))}

//                       </div>

//                     </div>

//                     {/* ACTION */}

//                     <div className="flex shrink-0 gap-2">

//                       <button
//                         type="button"
//                         onClick={() => handleDetail(tugas)}
//                         className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
//                       >
//                         Detail
//                       </button>

//                       <button
//                         type="button"
//                         onClick={() => bukaEdit(tugas)}
//                         className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
//                       >
//                         Edit
//                       </button>

//                     </div>

//                   </div>

//                 </div>

//               ))}

//             </div>

//           )}

//         </div>

//       </div>

//       {/* ================================= */}
//       {/* MODAL DETAIL */}
//       {/* ================================= */}

//       {tugasDetail && (

//         <div
//           className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/50 p-4"
//           onClick={() => setTugasDetail(null)}
//         >

//           <div
//             className="my-auto w-full max-w-2xl rounded-xl bg-white shadow-xl"
//             onClick={(e) => e.stopPropagation()}
//           >

//             {/* HEADER */}

//             <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">

//               <div>
//                 <h2 className="text-lg font-semibold text-gray-900">
//                   Detail Tugas
//                 </h2>

//                 <p className="mt-1 text-xs text-gray-500">
//                   Informasi lengkap tugas.
//                 </p>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setTugasDetail(null)}
//                 className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
//               >
//                 ✕
//               </button>

//             </div>

//             {/* BODY */}

//             <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">

//               {/* JUDUL */}

//               <div>
//                 <p className="text-xs font-medium text-gray-400">
//                   JUDUL TUGAS
//                 </p>

//                 <p className="mt-1 font-semibold text-gray-900">
//                   {tugasDetail.judul}
//                 </p>
//               </div>

//               {/* DESKRIPSI */}

//               <div>
//                 <p className="text-xs font-medium text-gray-400">
//                   DESKRIPSI
//                 </p>

//                 <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
//                   {tugasDetail.deskripsi || "-"}
//                 </p>
//               </div>

//               {/* JENIS */}

//               <div>
//                 <p className="text-xs font-medium text-gray-400">
//                   JENIS TUGAS
//                 </p>

//                 <p className="mt-1 text-sm text-gray-700">
//                   {tugasDetail.jenis_tugas}
//                 </p>
//               </div>

//               {/* STATUS */}

//               <div>
//                 <p className="text-xs font-medium text-gray-400">
//                   STATUS
//                 </p>

//                 <p className="mt-1 text-sm text-gray-700">
//                   {tugasDetail.status || "DRAF"}
//                 </p>
//               </div>

//               {/* TANGGAL */}

//               <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

//                 <div>
//                   <p className="text-xs font-medium text-gray-400">
//                     TANGGAL DIBUAT
//                   </p>

//                   <p className="mt-1 text-sm text-gray-700">
//                     {formatTanggal(tugasDetail.dibuat_pada)}
//                   </p>
//                 </div>

//                 <div>
//                   <p className="text-xs font-medium text-gray-400">
//                     TENGGAT WAKTU
//                   </p>

//                   <p className="mt-1 text-sm text-gray-700">
//                     {formatTanggal(tugasDetail.tenggat_waktu)}
//                   </p>
//                 </div>

//               </div>

//               {/* LINK */}

//               <div>
//                 <p className="text-xs font-medium text-gray-400">
//                   LINK TUGAS
//                 </p>

//                 {tugasDetail.link_kuis?.url_kuis ? (

//                   <a
//                     href={tugasDetail.link_kuis.url_kuis}
//                     target="_blank"
//                     rel="noreferrer"
//                     className="mt-1 block break-all text-sm text-blue-600 hover:underline"
//                   >
//                     {tugasDetail.link_kuis.url_kuis}
//                   </a>

//                 ) : (

//                   <p className="mt-1 text-sm text-gray-700">
//                     Tidak ada link tugas.
//                   </p>

//                 )}

//               </div>

//               {/* PENERIMA */}

//               <div>
//                 <p className="text-xs font-medium text-gray-400">
//                   PENERIMA / KELAS
//                 </p>

//                 <div className="mt-2 flex flex-wrap gap-2">

//                   {getNamaKelas(tugasDetail).length > 0 ? (

//                     getNamaKelas(tugasDetail).map((nama, index) => (

//                       <span
//                         key={index}
//                         className="rounded-md bg-blue-50 px-2.5 py-1 text-xs text-blue-700"
//                       >
//                         {nama}
//                       </span>

//                     ))

//                   ) : (

//                     <p className="text-sm text-gray-500">
//                       Tidak ada penerima.
//                     </p>

//                   )}

//                 </div>
//               </div>

//               {/* LAMPIRAN */}

//               <div>
//                 <p className="text-xs font-medium text-gray-400">
//                   LAMPIRAN
//                 </p>

//                 {tugasDetail.file_tugas?.length > 0 ? (

//                   <div className="mt-2 space-y-2">

//                     {tugasDetail.file_tugas.map((file) => (

//                       <a
//                         key={file.id_file}
//                         href={file.alamat_file}
//                         target="_blank"
//                         rel="noreferrer"
//                         className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3 text-sm hover:bg-gray-50"
//                       >

//                         <span className="min-w-0 truncate font-medium text-blue-600">
//                           {file.nama_file}
//                         </span>

//                         <span className="shrink-0 text-xs text-gray-400">
//                           {file.ukuran_file
//                             ? `${(file.ukuran_file / 1024 / 1024).toFixed(2)} MB`
//                             : ""}
//                         </span>

//                       </a>

//                     ))}

//                   </div>

//                 ) : (

//                   <p className="mt-1 text-sm text-gray-700">
//                     Tidak ada lampiran.
//                   </p>

//                 )}

//               </div>

//             </div>

//             {/* FOOTER */}

//             <div className="flex justify-between border-t border-gray-100 px-5 py-4">

//               <button
//                 type="button"
//                 onClick={() => {
//                   setTugasDetail(null);
//                   bukaEdit(tugasDetail);
//                 }}
//                 className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
//               >
//                 Edit Tugas
//               </button>

//               <button
//                 type="button"
//                 onClick={() => setTugasDetail(null)}
//                 className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
//               >
//                 Tutup
//               </button>

//             </div>

//           </div>

//         </div>

//       )}

//     </div>
//   );
// }

// export default TugasGuru;
