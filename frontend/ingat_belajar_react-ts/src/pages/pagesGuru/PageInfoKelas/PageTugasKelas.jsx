
// import { useState } from "react";
// import { useNavigate, useOutletContext, useParams } from "react-router-dom";
// import useTugasKelas from "../../../costomHook/TugasKelasGuru";

// import LoadingData from "../../../components/Loading";
// import EmptyData from "../../../components/DataKosong";
// import ErrorData from "../../../components/Error";

// const TugasKelas = () => {
//   const { id_kelas } = useParams();
//   const { kelas } = useOutletContext();
//   const navigate = useNavigate();

//   const {
//     tugas,
//     isLoading,
//     isError,
//     error,
//     refetch,
//     buatTugas,
//     editTugas,
//     hapusTugas,
//     isCreating,
//     isUpdating,
//   } = useTugasKelas(id_kelas);

//   const [showForm, setShowForm] = useState(false);
//   const [editId, setEditId] = useState(null);
//   const [menuId, setMenuId] = useState(null);
//   const [detail, setDetail] = useState(null);
//   const [form, setForm] = useState({
//     judul: "",
//     deskripsi: "",
//     jenis_tugas: "TUGAS",
//     tenggat_waktu: "",
//     status: "DIPUBLIKASIKAN",
//   });
//   const [formError, setFormError] = useState("");

//   const resetForm = () => {
//     setForm({
//       judul: "",
//       deskripsi: "",
//       jenis_tugas: "TUGAS",
//       tenggat_waktu: "",
//       status: "DIPUBLIKASIKAN",
//     });
//     setEditId(null);
//     setFormError("");
//     setShowForm(false);
//   };

//   const mulaiEdit = (item) => {
//     setForm({
//       judul: item.judul || "",
//       deskripsi: item.deskripsi || "",
//       jenis_tugas: item.jenis_tugas || "TUGAS",
//       tenggat_waktu: item.tenggat_waktu
//         ? new Date(item.tenggat_waktu).toISOString().slice(0, 16)
//         : "",
//       status: item.status || "DRAF",
//     });
//     setEditId(item.id_tugas);
//     setShowForm(true);
//     setMenuId(null);
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setFormError("");

//     if (!form.judul.trim()) {
//       setFormError("Judul tugas wajib diisi.");
//       return;
//     }

//     const payload = {
//       ...form,
//       judul: form.judul.trim(),
//       deskripsi: form.deskripsi.trim(),
//       tenggat_waktu: form.tenggat_waktu || null,
//     };

//     try {
//       if (editId) {
//         await editTugas({ id_tugas: editId, data: payload });
//       } else {
//         await buatTugas({ id_kelas, data: payload });
//       }
//       resetForm();
//     } catch (err) {
//       setFormError(
//         err?.response?.data?.message || "Gagal menyimpan tugas."
//       );
//     }
//   };

//   const handleHapus = async (id_tugas) => {
//     const yakin = window.confirm("Yakin ingin menghapus tugas ini?");
//     if (!yakin) return;

//     try {
//       await hapusTugas(id_tugas);
//       setMenuId(null);
//     } catch (err) {
//       window.alert(err?.response?.data?.message || "Gagal menghapus tugas.");
//     }
//   };

//   if (isLoading) return <LoadingData />;
//   if (isError) return <ErrorData error={error} onRetry={refetch} />;

//   return (
//     <section className="space-y-5">
//       <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
//         <div>
//           <h2 className="text-xl font-bold text-gray-900">Tugas Kelas</h2>
//           <p className="mt-1 text-sm text-gray-500">
//             Kelola tugas untuk kelas {kelas.nama_kelas}.
//           </p>
//         </div>

//         <button
//           onClick={() => {
//             resetForm();
//             setShowForm(true);
//           }}
//           className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
//         >
//           <span className="text-lg">+</span>
//           Buat Tugas
//         </button>
//       </div>

//       {showForm && (
//         <form
//           onSubmit={handleSubmit}
//           className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
//         >
//           <div className="flex items-center justify-between">
//             <h3 className="font-semibold text-gray-900">
//               {editId ? "Edit Tugas" : "Buat Tugas Baru"}
//             </h3>
//             <button type="button" onClick={resetForm} className="text-sm text-gray-500 hover:text-gray-800">
//               Tutup
//             </button>
//           </div>

//           {formError && (
//             <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
//               {formError}
//             </div>
//           )}

//           <div>
//             <label className="mb-1.5 block text-sm font-medium text-gray-700">
//               Judul Tugas
//             </label>
//             <input
//               value={form.judul}
//               onChange={(e) => setForm({ ...form, judul: e.target.value })}
//               className="w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm focus:border-blue-500 focus:ring-blue-500"
//               placeholder="Masukkan judul tugas"
//             />
//           </div>

//           <div>
//             <label className="mb-1.5 block text-sm font-medium text-gray-700">
//               Deskripsi
//             </label>
//             <textarea
//               rows="4"
//               value={form.deskripsi}
//               onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
//               className="w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm focus:border-blue-500 focus:ring-blue-500"
//               placeholder="Jelaskan instruksi tugas"
//             />
//           </div>

//           <div className="grid gap-4 sm:grid-cols-2">
//             <div>
//               <label className="mb-1.5 block text-sm font-medium text-gray-700">
//                 Jenis Tugas
//               </label>
//               <select
//                 value={form.jenis_tugas}
//                 onChange={(e) => setForm({ ...form, jenis_tugas: e.target.value })}
//                 className="w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm focus:border-blue-500 focus:ring-blue-500"
//               >
//                 <option value="TUGAS">Tugas</option>
//                 <option value="KUIS">Kuis</option>
//               </select>
//             </div>

//             <div>
//               <label className="mb-1.5 block text-sm font-medium text-gray-700">
//                 Tenggat Waktu
//               </label>
//               <input
//                 type="datetime-local"
//                 value={form.tenggat_waktu}
//                 onChange={(e) => setForm({ ...form, tenggat_waktu: e.target.value })}
//                 className="w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm focus:border-blue-500 focus:ring-blue-500"
//               />
//             </div>
//           </div>

//           <div className="flex flex-wrap justify-end gap-2">
//             <button type="button" onClick={resetForm} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
//               Batal
//             </button>
//             <button
//               disabled={isCreating || isUpdating}
//               className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
//             >
//               {isCreating || isUpdating ? "Menyimpan..." : "Simpan Tugas"}
//             </button>
//           </div>
//         </form>
//       )}

//       {tugas.length === 0 ? (
//         <EmptyData
//           title="Belum ada tugas"
//           description="Buat tugas pertama untuk murid di kelas ini."
//         />
//       ) : (
//         <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
//           {tugas.map((item) => (
//             <article key={item.id_tugas} className="relative rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
//               <div className="flex items-start justify-between gap-3">
//                 <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
//                   {item.jenis_tugas || "Tugas"}
//                 </span>

//                 <div className="relative">
//                   <button
//                     onClick={() => setMenuId(menuId === item.id_tugas ? null : item.id_tugas)}
//                     className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
//                     aria-label="Menu tugas"
//                   >
//                     <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
//                       <circle cx="5" cy="12" r="1.8" />
//                       <circle cx="12" cy="12" r="1.8" />
//                       <circle cx="19" cy="12" r="1.8" />
//                     </svg>
//                   </button>

//                   {menuId === item.id_tugas && (
//                     <div className="absolute right-0 z-20 mt-1 w-44 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
//                       <button onClick={() => { setDetail(item); setMenuId(null); }} className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100">
//                         Detail Tugas
//                       </button>
//                      <button
//   onClick={() =>
//     navigate(
//       `/guru/kelas/${id_kelas}/tugas/${item.id_tugas}/penilaian`
//     )
//   }
//   className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
// >
//   Penilaian Tugas
// </button>
//                       <button onClick={() => mulaiEdit(item)} className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100">
//                         Edit Tugas
//                       </button>
//                       <button onClick={() => handleHapus(item.id_tugas)} className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50">
//                         Hapus Tugas
//                       </button>
//                     </div>
//                   )}
//                 </div>
//               </div>

//               <h3 className="mt-3 text-lg font-semibold text-gray-900">
//                 {item.judul}
//               </h3>
//               <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-gray-500">
//                 {item.deskripsi || "Tidak ada deskripsi."}
//               </p>

//               <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
//                 <span className="text-xs text-gray-500">
//                   Tenggat: {item.tenggat_waktu
//                     ? new Date(item.tenggat_waktu).toLocaleString("id-ID")
//                     : "Tidak ditentukan"}
//                 </span>
//                 <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
//                   {item.status || "DRAF"}
//                 </span>
//               </div>
//             </article>
//           ))}
//         </div>
//       )}

//       {detail && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
//           <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
//             <div className="flex items-start justify-between">
//               <h3 className="text-lg font-bold text-gray-900">Detail Tugas</h3>
//               <button onClick={() => setDetail(null)} className="text-gray-500 hover:text-gray-800">✕</button>
//             </div>
//             <h4 className="mt-5 font-semibold text-gray-900">{detail.judul}</h4>
//             <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
//               {detail.deskripsi || "Tidak ada deskripsi."}
//             </p>
//             <p className="mt-4 text-sm text-gray-500">
//               Jenis: {detail.jenis_tugas}
//             </p>
//             <button onClick={() => setDetail(null)} className="mt-6 w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800">
//               Tutup
//             </button>
//           </div>
//         </div>
//       )}
//     </section>
//   );
// };

// export default TugasKelas;

import { useState } from "react";
import { useParams } from "react-router-dom";

// import {
//   useAmbilTugas,
// //   useBuatTugas,
// //   useEditTugas,
// //   useHapusTugas,
// } from "../../../costomHook/TugasGuru";

import { useAmbilTugas,useEditTugas,useHapusTugas,useBuatTugas} from "../../../costomHook/TugasGuru";

import { uploadFileCloudinary } from "../../../config/Cloudinary.Config";

import ModalPenilaianTugas from "../../../components/PenilaianTugasGuru";
import ModalChatTugas from "../../../components/ChatTugasGuru";

// ==========================================
// KONFIGURASI
// ==========================================

const jenisTugas = [
  "Kuis",
  "Esai",
  "Jawaban Teks",
  "Berkas",
];

const formKosong = {
  judul: "",
  deskripsi: "",
  jenis_tugas: "",
  link_kuis: "",
  tenggat_waktu: "",
  lampiran: [],
  fileLama: [],
  hapus_file: [],
};

// ==========================================
// HELPER
// ==========================================

const formatTanggal = (tanggal) => {
  if (!tanggal) return "-";

  return new Date(tanggal).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const formatTanggalInput = (tanggal) => {
  if (!tanggal) return "";

  const date = new Date(tanggal);
  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Terjadi kesalahan. Silakan coba kembali."
  );
};

// ==========================================
// KOMPONEN UTAMA
// ==========================================

function TugasGuru() {
  // ----------------------------------------
  // PARAMS KELAS
  // ----------------------------------------

  const { id_kelas } = useParams();

  // ----------------------------------------
  // STATE
  // ----------------------------------------

  const [form, setForm] = useState(formKosong);
  const [error, setError] = useState({});
  const [pesanError, setPesanError] = useState("");

  const [formTerbuka, setFormTerbuka] = useState(false);
  const [tugasDetail, setTugasDetail] = useState(null);
  const [tugasEdit, setTugasEdit] = useState(null);
  const [tugasPenilaian, setTugasPenilaian] = useState(null);
  const [tugasChat, setTugasChat] = useState(null);

  // ----------------------------------------
  // REACT QUERY
  // ----------------------------------------

  const {
    data: responseTugas,
    isLoading: loadingTugas,
    isError: errorTugas,
    error: kesalahanTugas,
    refetch: refetchTugas,
  } = useAmbilTugas(id_kelas);

  const buatMutation = useBuatTugas(id_kelas);
  const editMutation = useEditTugas(id_kelas);
  const hapusMutation = useHapusTugas(id_kelas);

  const loading =
    buatMutation.isPending ||
    editMutation.isPending;

  // ----------------------------------------
  // DATA
  // ----------------------------------------

  const daftarTugas = responseTugas?.data || [];

  // ----------------------------------------
  // HELPER FORM
  // ----------------------------------------

  const ubahForm = (name, value) => {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError((prev) => ({
      ...prev,
      [name]: "",
    }));

    setPesanError("");
  };

  // ----------------------------------------
  // PILIH FILE BARU
  // ----------------------------------------

  const handleLampiran = (e) => {
    const files = Array.from(e.target.files || []);
    const jumlahSekarang = form.fileLama.length + form.lampiran.length;

    if (jumlahSekarang + files.length > 5) {
      setPesanError("Maksimal 5 file lampiran.");
      e.target.value = "";
      return;
    }

    const formatDiizinkan = [
      "pdf",
      "jpg",
      "jpeg",
      "png",
      "doc",
      "docx",
    ];

    const fileValid = [];

    for (const file of files) {
      const format = file.name.split(".").pop().toLowerCase();

      if (!formatDiizinkan.includes(format)) {
        setPesanError(`${file.name}: format file tidak diizinkan.`);
        e.target.value = "";
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        setPesanError(`${file.name}: ukuran file maksimal 10 MB.`);
        e.target.value = "";
        return;
      }

      fileValid.push(file);
    }

    setForm((prev) => ({
      ...prev,
      lampiran: [...prev.lampiran, ...fileValid],
    }));

    setPesanError("");
    e.target.value = "";
  };

  // ----------------------------------------
  // HAPUS FILE BARU & LAMA
  // ----------------------------------------

  const hapusLampiranBaru = (index) => {
    setForm((prev) => ({
      ...prev,
      lampiran: prev.lampiran.filter((_, i) => i !== index),
    }));
  };

  const hapusLampiranLama = (id_file) => {
    setForm((prev) => ({
      ...prev,
      fileLama: prev.fileLama.filter((file) => file.id_file !== id_file),
      hapus_file: [...prev.hapus_file, id_file],
    }));
  };

  // ----------------------------------------
  // VALIDASI FORM
  // ----------------------------------------

  const validasiForm = () => {
    const errorBaru = {};

    if (!form.judul.trim()) {
      errorBaru.judul = "Judul tugas wajib diisi.";
    } else if (form.judul.trim().length > 150) {
      errorBaru.judul = "Judul maksimal 150 karakter.";
    }

    if (!form.deskripsi.trim()) {
      errorBaru.deskripsi = "Deskripsi wajib diisi.";
    }

    if (!jenisTugas.includes(form.jenis_tugas)) {
      errorBaru.jenis_tugas = "Pilih jenis tugas.";
    }

    if (form.jenis_tugas === "Esai" && !form.link_kuis.trim()) {
      errorBaru.link_kuis = "Link wajib diisi untuk Esai.";
    }

    if (form.link_kuis.trim()) {
      try {
        const url = new URL(form.link_kuis.trim());

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error();
        }
      } catch {
        errorBaru.link_kuis = "Format link tidak valid.";
      }
    }

    const jumlahFile = form.fileLama.length + form.lampiran.length;

    if (jumlahFile > 5) {
      errorBaru.lampiran = "Maksimal 5 file.";
    }

    if (form.tenggat_waktu && !tugasEdit) {
      const tanggal = new Date(form.tenggat_waktu);

      if (Number.isNaN(tanggal.getTime()) || tanggal <= new Date()) {
        errorBaru.tenggat_waktu = "Tenggat harus berada di masa depan.";
      }
    }

    setError(errorBaru);

    return Object.keys(errorBaru).length === 0;
  };

  // ----------------------------------------
  // RESET & BUKA FORM
  // ----------------------------------------

  const resetForm = () => {
    setForm(formKosong);
    setError({});
    setPesanError("");
    setFormTerbuka(false);
    setTugasEdit(null);
  };

  const bukaForm = () => {
    setForm(formKosong);
    setError({});
    setPesanError("");
    setTugasEdit(null);
    setFormTerbuka(true);
  };

  const bukaEdit = (tugas) => {
    const sudahDigunakan =
      (tugas._count?.pengumpulan_tugas || 0) > 0 ||
      (tugas._count?.percobaan_kuis || 0) > 0;

    setTugasEdit(tugas);

    setForm({
      judul: tugas.judul || "",
      deskripsi: tugas.deskripsi || "",
      jenis_tugas: tugas.jenis_tugas || "",
      link_kuis: tugas.link_kuis?.url_kuis || "",
      tenggat_waktu: formatTanggalInput(tugas.tenggat_waktu),
      lampiran: [],
      fileLama: sudahDigunakan ? [] : [...(tugas.file_tugas || [])],
      hapus_file: [],
    });

    setError({});
    setPesanError("");
    setFormTerbuka(true);
  };

  // ----------------------------------------
  // UPLOAD FILE CLOUDINARY
  // ----------------------------------------

  const uploadLampiran = async () => {
    const fileTugas = [];

    for (const file of form.lampiran) {
      const hasil = await uploadFileCloudinary(file);
      const metadata = hasil?.data || hasil;

      if (!metadata?.public_id) {
        throw new Error(
          `Upload ${file.name} gagal: public_id tidak ditemukan.`
        );
      }

      fileTugas.push({
        public_id: metadata.public_id,
        resource_type:
          metadata.resource_type ||
          (file.type.startsWith("image/") ? "image" : "raw"),
        nama_file: file.name,
      });
    }

    return fileTugas;
  };

  // ----------------------------------------
  // SUBMIT FORM (BUAT & EDIT)
  // ----------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;
    if (!validasiForm()) return;

    setPesanError("");

    try {
      const fileTugas = await uploadLampiran();

      const dataTugas = {
        judul: form.judul.trim(),
        deskripsi: form.deskripsi.trim(),
        jenis_tugas: form.jenis_tugas,
        link_kuis: form.link_kuis.trim(),
        tenggat_waktu: form.tenggat_waktu
          ? new Date(form.tenggat_waktu).toISOString()
          : null,
        file_tugas: fileTugas,
      };

      if (tugasEdit) {
        await editMutation.mutateAsync({
          id_tugas: tugasEdit.id_tugas,
          data: {
            ...dataTugas,
            hapus_file: form.hapus_file,
          },
        });
      } else {
        // Sasaran kelas otomatis diambil dari useParams
        await buatMutation.mutateAsync({
          ...dataTugas,
          penerima: [id_kelas],
        });
      }

      resetForm();
      setTugasDetail(null);
    } catch (err) {
      setPesanError(getErrorMessage(err));
    }
  };

  // ----------------------------------------
  // HAPUS TUGAS SESUAI KELAS
  // ----------------------------------------

  const handleHapus = async (tugas) => {
    const konfirmasi = window.confirm(
      `Hapus tugas "${tugas.judul}" dari kelas ini?`
    );

    if (!konfirmasi) return;

    try {
      await hapusMutation.mutateAsync(tugas.id_tugas);

      if (tugasDetail?.id_tugas === tugas.id_tugas) {
        setTugasDetail(null);
      }
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  // ----------------------------------------
  // NAMA KELAS & DETAIL
  // ----------------------------------------

  const getNamaKelas = (tugas) => {
    return (tugas.sasaran_tugas || [])
      .map((item) => item.kelas?.nama_kelas)
      .filter(Boolean);
  };

  const handleDetail = (tugas) => {
    setTugasDetail(tugas);
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}

        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tugas</h1>
            <p className="mt-1 text-sm text-gray-500">
              Kelola dan buat tugas untuk kelas ini.
            </p>
          </div>

          <button
            type="button"
            onClick={bukaForm}
            className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
          >
            + Buat Tugas
          </button>
        </div>

        {/* ================================= */}
        {/* FORM BUAT / EDIT (TANPA PILIH SASARAN) */}
        {/* ================================= */}

        {formTerbuka && (
          <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex items-center justify-between border-b pb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {tugasEdit ? "Edit Tugas" : "Buat Tugas Baru"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Lengkapi informasi tugas untuk kelas ini.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                disabled={loading}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* JUDUL */}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Judul Tugas *
                </label>

                <input
                  type="text"
                  maxLength={150}
                  value={form.judul}
                  onChange={(e) => ubahForm("judul", e.target.value)}
                  disabled={loading}
                  placeholder="Masukkan judul tugas"
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none ${
                    error.judul
                      ? "border-red-500"
                      : "border-gray-300 focus:border-blue-500"
                  }`}
                />

                {error.judul && (
                  <p className="mt-1 text-xs text-red-600">{error.judul}</p>
                )}
              </div>

              {/* DESKRIPSI */}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Deskripsi *
                </label>

                <textarea
                  rows={4}
                  value={form.deskripsi}
                  onChange={(e) => ubahForm("deskripsi", e.target.value)}
                  disabled={loading}
                  placeholder="Tuliskan deskripsi tugas"
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none ${
                    error.deskripsi ? "border-red-500" : "border-gray-300"
                  }`}
                />

                {error.deskripsi && (
                  <p className="mt-1 text-xs text-red-600">{error.deskripsi}</p>
                )}
              </div>

              {/* JENIS TUGAS */}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Jenis Tugas *
                </label>

                <select
                  value={form.jenis_tugas}
                  onChange={(e) => ubahForm("jenis_tugas", e.target.value)}
                  disabled={
                    loading ||
                    Boolean(
                      tugasEdit &&
                        ((tugasEdit._count?.pengumpulan_tugas || 0) > 0 ||
                          (tugasEdit._count?.percobaan_kuis || 0) > 0)
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
                >
                  <option value="">Pilih jenis tugas</option>

                  {jenisTugas.map((jenis) => (
                    <option key={jenis} value={jenis}>
                      {jenis}
                    </option>
                  ))}
                </select>

                {error.jenis_tugas && (
                  <p className="mt-1 text-xs text-red-600">
                    {error.jenis_tugas}
                  </p>
                )}
              </div>

              {/* LINK */}

              {form.jenis_tugas && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Link Tugas{" "}
                    {form.jenis_tugas === "Esai" ? "*" : "(Opsional)"}
                  </label>

                  <input
                    type="url"
                    value={form.link_kuis}
                    onChange={(e) => ubahForm("link_kuis", e.target.value)}
                    disabled={
                      loading ||
                      Boolean(
                        tugasEdit &&
                          ((tugasEdit._count?.pengumpulan_tugas || 0) > 0 ||
                            (tugasEdit._count?.percobaan_kuis || 0) > 0)
                      )
                    }
                    placeholder="https://contoh.com"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
                  />

                  {error.link_kuis && (
                    <p className="mt-1 text-xs text-red-600">
                      {error.link_kuis}
                    </p>
                  )}
                </div>
              )}

              {/* TENGGAT */}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Batas Waktu
                </label>

                <input
                  type="datetime-local"
                  value={form.tenggat_waktu}
                  onChange={(e) => ubahForm("tenggat_waktu", e.target.value)}
                  disabled={loading}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
                />

                {error.tenggat_waktu && (
                  <p className="mt-1 text-xs text-red-600">
                    {error.tenggat_waktu}
                  </p>
                )}
              </div>

              {/* FILE LAMA */}

              {form.fileLama.length > 0 && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Lampiran Saat Ini
                  </label>

                  <div className="space-y-2">
                    {form.fileLama.map((file) => (
                      <div
                        key={file.id_file}
                        className="flex items-center justify-between rounded-lg border border-gray-200 p-3"
                      >
                        <a
                          href={file.alamat_file}
                          target="_blank"
                          rel="noreferrer"
                          className="min-w-0 truncate text-sm text-blue-600 hover:underline"
                        >
                          {file.nama_file}
                        </a>

                        <button
                          type="button"
                          onClick={() => hapusLampiranLama(file.id_file)}
                          disabled={loading}
                          className="ml-3 text-sm text-red-600"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* FILE BARU */}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Tambah Lampiran
                </label>

                <input
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  onChange={handleLampiran}
                  disabled={loading}
                  className="block w-full cursor-pointer rounded-lg border border-gray-300 bg-gray-50 text-sm file:mr-4 file:border-0 file:bg-blue-50 file:px-4 file:py-2.5 file:font-medium file:text-blue-700"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Maksimal 5 file keseluruhan, masing-masing 10 MB.
                </p>

                {form.lampiran.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {form.lampiran.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="flex items-center justify-between rounded-lg border border-gray-200 p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-gray-700">
                            {file.name}
                          </p>
                          <p className="text-xs text-gray-400">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => hapusLampiranBaru(index)}
                          disabled={loading}
                          className="ml-3 text-sm text-red-600"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ERROR */}

              {pesanError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {pesanError}
                </div>
              )}

              {/* BUTTON */}

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={loading}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading
                    ? "Menyimpan..."
                    : tugasEdit
                    ? "Simpan Perubahan"
                    : "Buat Tugas"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ================================= */}
        {/* DAFTAR TUGAS */}
        {/* ================================= */}

        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-gray-900">Daftar Tugas</h2>
              <p className="mt-1 text-sm text-gray-500">
                Tugas yang diberikan pada kelas ini.
              </p>
            </div>

            <button
              type="button"
              onClick={() => refetchTugas()}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
            >
              Muat Ulang
            </button>
          </div>

          {loadingTugas ? (
            <div className="py-14 text-center text-sm text-gray-500">
              Memuat daftar tugas...
            </div>
          ) : errorTugas ? (
            <div className="px-5 py-14 text-center">
              <p className="text-sm text-red-600">
                {getErrorMessage(kesalahanTugas)}
              </p>

              <button
                onClick={() => refetchTugas()}
                className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm text-white"
              >
                Coba Lagi
              </button>
            </div>
          ) : daftarTugas.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
              <h3 className="font-semibold text-gray-800">Belum Ada Tugas</h3>
              <p className="mt-1 text-sm text-gray-500">
                Tugas yang kamu buat di kelas ini akan ditampilkan di sini.
              </p>

              <button
                type="button"
                onClick={bukaForm}
                className="mt-5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white"
              >
                Buat Tugas Pertama
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {daftarTugas.map((tugas) => (
                <div key={tugas.id_tugas} className="px-5 py-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    {/* INFORMASI CARD */}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-gray-900">
                          {tugas.judul}
                        </h3>

                        <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs text-blue-700">
                          {tugas.jenis_tugas}
                        </span>

                        <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
                          {tugas.status || "DRAF"}
                        </span>
                      </div>

                      <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                        {tugas.deskripsi}
                      </p>

                      {/* DETAIL SINGKAT */}

                      <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-gray-500 sm:grid-cols-2">
                        <p>
                          <span className="font-medium text-gray-700">
                            Dibuat:
                          </span>{" "}
                          {formatTanggal(tugas.dibuat_pada)}
                        </p>

                        <p>
                          <span className="font-medium text-gray-700">
                            Tenggat:
                          </span>{" "}
                          {formatTanggal(tugas.tenggat_waktu)}
                        </p>

                        <p>
                          <span className="font-medium text-gray-700">
                            Lampiran:
                          </span>{" "}
                          {tugas.file_tugas?.length || 0} file
                        </p>

                        <p>
                          <span className="font-medium text-gray-700">
                            Dikumpulkan:
                          </span>{" "}
                          {tugas._count?.pengumpulan_tugas || 0} murid
                        </p>
                      </div>
                    </div>

                    {/* ================================= */}
                    {/* TOMBOL ICON AKSI (DETAIL, PENILAIAN, CHAT, EDIT, HAPUS) */}
                    {/* ================================= */}

                    <div className="flex shrink-0 items-center gap-2">
                      {/* ICON DETAIL */}
                      <button
                        type="button"
                        onClick={() => handleDetail(tugas)}
                        title="Detail Tugas"
                        aria-label="Detail Tugas"
                        className="rounded-lg border border-gray-200 p-2 text-blue-700 hover:bg-blue-50"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.25 12s3.75-7.5 9.75-7.5 9.75 7.5 9.75 7.5-3.75 7.5-9.75 7.5S2.25 12 2.25 12z"
                          />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>

                      {/* ICON PENILAIAN */}
                      <button
                        type="button"
                        onClick={() => setTugasPenilaian(tugas)}
                        title="Penilaian Tugas"
                        aria-label="Penilaian Tugas"
                        className="rounded-lg border border-gray-200 p-2 text-emerald-700 hover:bg-emerald-50"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9 12.75L11.25 15 15 9.75M9 5.25h6M9 3.75h6a1.5 1.5 0 011.5 1.5v13.5a1.5 1.5 0 01-1.5 1.5H9a1.5 1.5 0 01-1.5-1.5V5.25a1.5 1.5 0 011.5-1.5z"
                          />
                        </svg>
                      </button>

                      {/* ICON CHAT */}
                      <button
                        type="button"
                        onClick={() => setTugasChat(tugas)}
                        title="Chat Tugas"
                        aria-label="Chat Tugas"
                        className="rounded-lg border border-gray-200 p-2 text-indigo-700 hover:bg-indigo-50"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M7.5 8.25h9m-9 3h6m-9.75 6.75V6.75A2.25 2.25 0 016 4.5h12a2.25 2.25 0 012.25 2.25v7.5A2.25 2.25 0 0118 16.5H8.25l-4.5 3.75z"
                          />
                        </svg>
                      </button>

                      {/* ICON EDIT */}
                      <button
                        type="button"
                        onClick={() => bukaEdit(tugas)}
                        title="Edit Tugas"
                        aria-label="Edit Tugas"
                        className="rounded-lg border border-gray-200 p-2 text-amber-600 hover:bg-amber-50"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z"
                          />
                        </svg>
                      </button>

                      {/* ICON HAPUS */}
                      <button
                        type="button"
                        onClick={() => handleHapus(tugas)}
                        disabled={hapusMutation.isPending}
                        title="Hapus Tugas"
                        aria-label="Hapus Tugas"
                        className="rounded-lg border border-gray-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ================================= */}
      {/* MODAL DETAIL TUGAS */}
      {/* ================================= */}

      {tugasDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/50 p-4"
          onClick={() => setTugasDetail(null)}
        >
          <div
            className="my-auto w-full max-w-2xl rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Detail Tugas
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Informasi lengkap tugas.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setTugasDetail(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                ✕
              </button>
            </div>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
              <div>
                <p className="text-xs font-medium text-gray-400">JUDUL TUGAS</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {tugasDetail.judul}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-400">DESKRIPSI</p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
                  {tugasDetail.deskripsi || "-"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-400">JENIS TUGAS</p>
                <p className="mt-1 text-sm text-gray-700">
                  {tugasDetail.jenis_tugas}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-400">STATUS</p>
                <p className="mt-1 text-sm text-gray-700">
                  {tugasDetail.status || "DRAF"}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-gray-400">
                    TANGGAL DIBUAT
                  </p>
                  <p className="mt-1 text-sm text-gray-700">
                    {formatTanggal(tugasDetail.dibuat_pada)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-400">
                    TENGGAT WAKTU
                  </p>
                  <p className="mt-1 text-sm text-gray-700">
                    {formatTanggal(tugasDetail.tenggat_waktu)}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-400">LINK TUGAS</p>
                {tugasDetail.link_kuis?.url_kuis ? (
                  <a
                    href={tugasDetail.link_kuis.url_kuis}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 block break-all text-sm text-blue-600 hover:underline"
                  >
                    {tugasDetail.link_kuis.url_kuis}
                  </a>
                ) : (
                  <p className="mt-1 text-sm text-gray-700">
                    Tidak ada link tugas.
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-gray-400">
                  PENERIMA / KELAS
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {getNamaKelas(tugasDetail).length > 0 ? (
                    getNamaKelas(tugasDetail).map((nama, index) => (
                      <span
                        key={index}
                        className="rounded-md bg-blue-50 px-2.5 py-1 text-xs text-blue-700"
                      >
                        {nama}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">Tidak ada penerima.</p>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-400">LAMPIRAN</p>
                {tugasDetail.file_tugas?.length > 0 ? (
                  <div className="mt-2 space-y-2">
                    {tugasDetail.file_tugas.map((file) => (
                      <a
                        key={file.id_file}
                        href={file.alamat_file}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3 text-sm hover:bg-gray-50"
                      >
                        <span className="min-w-0 truncate font-medium text-blue-600">
                          {file.nama_file}
                        </span>
                        <span className="shrink-0 text-xs text-gray-400">
                          {file.ukuran_file
                            ? `${(file.ukuran_file / 1024 / 1024).toFixed(2)} MB`
                            : ""}
                        </span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-gray-700">
                    Tidak ada lampiran.
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-between border-t border-gray-100 px-5 py-4">
              <button
                type="button"
                onClick={() => {
                  setTugasDetail(null);
                  bukaEdit(tugasDetail);
                }}
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
              >
                Edit Tugas
              </button>

              <button
                type="button"
                onClick={() => setTugasDetail(null)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================= */}
      {/* MODAL PENILAIAN TUGAS */}
      {/* ================================= */}

      {tugasPenilaian && (
        <ModalPenilaianTugas
          tugas={tugasPenilaian}
          id_kelas={id_kelas}
          onClose={() => setTugasPenilaian(null)}
        />
      )}

      {/* ================================= */}
      {/* MODAL CHAT TUGAS */}
      {/* ================================= */}

      {tugasChat && (
        <ModalChatTugas
          tugas={tugasChat}
          id_kelas={id_kelas}
          onClose={() => setTugasChat(null)}
        />
      )}
    </div>
  );
}

export default TugasGuru;