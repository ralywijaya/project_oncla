aku ingin kamu beberapa tampilan disini code ini ,aku ingin untuk tombol detail dihilangkan dan hanya ada tombol icon yang berisi detail,edit,haapus ,penilaian,chat,juga aku ingin untuk pengambilan tugas itu harus sesuai dengan kelas yang di pakai jadi menggunkan use params dan aku ingin juga untuk bagian buat tugas dan edit untuk sasaran dibuat sesuai dengan kelas yang di masuki jadi pake use params ,untuk penghapusan tugas sesuai sasaran ,untuk detail nantinya kamu bisa isi sesuai code yang aku kirim sebagai contoh dan nanti untuk icon nya aku akan menggunkan code referensi ,dan untuk penilaian nanti kamu tolong buatkan aku sebuah costome hook baru yang dimana nanti aku akan kasih kamu sebuah shema nya untuk di pelajari ,untuk contoh ui penilaian nantinya juga akan aku kasih contoh ,aku ingin penilaian nanti untuk murid mengambil murid yang masuk dikelas itu jadi jangann mengambil murid yang belum masuk di kelas itu


ini adalah desain tugas yang akan aku gunakan nantinya



import { useState } from "react";

import {
  useAmbilTugas,
  useAmbilKelasTugas,
  useBuatTugas,
  useEditTugas,
} from "../../../costomHook/TugasGuru";

import { uploadFileCloudinary } from "../../../config/Cloudinary.Config";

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
  penerima: [],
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

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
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
  // STATE
  // ----------------------------------------

  const [form, setForm] = useState(formKosong);

  const [error, setError] = useState({});

  const [pesanError, setPesanError] = useState("");

  const [formTerbuka, setFormTerbuka] = useState(false);

  const [dropdownKelas, setDropdownKelas] = useState(false);

  const [tugasDetail, setTugasDetail] = useState(null);

  const [tugasEdit, setTugasEdit] = useState(null);

  // ----------------------------------------
  // REACT QUERY
  // ----------------------------------------

  const {
    data: responseTugas,
    isLoading: loadingTugas,
    isError: errorTugas,
    error: kesalahanTugas,
    refetch: refetchTugas,
  } = useAmbilTugas();

const {
  kelas: daftarKelas,
  isLoading: loadingKelas,
  isError: errorKelas,
  error: kesalahanKelas,
  refetch: refetchKelas,
} = useAmbilKelasTugas();
  const buatMutation = useBuatTugas();

  const editMutation = useEditTugas();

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
  // PILIH KELAS
  // ----------------------------------------

  const handlePilihKelas = (id_kelas) => {
    setForm((prev) => {
      const sudahDipilih = prev.penerima.includes(id_kelas);

      return {
        ...prev,

        penerima: sudahDipilih
          ? prev.penerima.filter((id) => id !== id_kelas)
          : [...prev.penerima, id_kelas],
      };
    });

    setError((prev) => ({
      ...prev,
      penerima: "",
    }));
  };

  // ----------------------------------------
  // PILIH FILE BARU
  // ----------------------------------------

  const handleLampiran = (e) => {
    const files = Array.from(e.target.files || []);

    const jumlahSekarang =
      form.fileLama.length +
      form.lampiran.length;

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
        setPesanError(
          `${file.name}: format file tidak diizinkan.`
        );
        e.target.value = "";
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        setPesanError(
          `${file.name}: ukuran file maksimal 10 MB.`
        );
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
  // HAPUS FILE BARU
  // ----------------------------------------

  const hapusLampiranBaru = (index) => {
    setForm((prev) => ({
      ...prev,

      lampiran: prev.lampiran.filter(
        (_, i) => i !== index
      ),
    }));
  };

  // ----------------------------------------
  // HAPUS FILE LAMA
  // ----------------------------------------

  const hapusLampiranLama = (id_file) => {
    setForm((prev) => ({
      ...prev,

      fileLama: prev.fileLama.filter(
        (file) => file.id_file !== id_file
      ),

      hapus_file: [
        ...prev.hapus_file,
        id_file,
      ],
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

    if (
      form.jenis_tugas === "Esai" &&
      !form.link_kuis.trim()
    ) {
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

    if (form.penerima.length === 0) {
      errorBaru.penerima = "Pilih minimal satu kelas.";
    }

    const jumlahFile =
      form.fileLama.length +
      form.lampiran.length;

    if (jumlahFile > 5) {
      errorBaru.lampiran = "Maksimal 5 file.";
    }

    if (form.tenggat_waktu) {
      const tanggal = new Date(form.tenggat_waktu);

      if (
        Number.isNaN(tanggal.getTime()) ||
        tanggal <= new Date()
      ) {
        errorBaru.tenggat_waktu =
          "Tenggat harus berada di masa depan.";
      }
    }

    setError(errorBaru);

    return Object.keys(errorBaru).length === 0;
  };

  // ----------------------------------------
  // RESET FORM
  // ----------------------------------------

  const resetForm = () => {
    setForm(formKosong);
    setError({});
    setPesanError("");
    setFormTerbuka(false);
    setDropdownKelas(false);
    setTugasEdit(null);
  };

  // ----------------------------------------
  // BUKA FORM BUAT
  // ----------------------------------------

  const bukaForm = () => {
    setForm(formKosong);
    setError({});
    setPesanError("");
    setTugasEdit(null);
    setFormTerbuka(true);
  };

  // ----------------------------------------
  // BUKA FORM EDIT
  // ----------------------------------------

  const bukaEdit = (tugas) => {
    // Tugas yang sudah digunakan siswa tidak boleh
    // diubah struktur dan lampirannya.
    const sudahDigunakan =
      (tugas._count?.pengumpulan_tugas || 0) > 0 ||
      (tugas._count?.percobaan_kuis || 0) > 0;

    setTugasEdit(tugas);

    setForm({
      judul: tugas.judul || "",
      deskripsi: tugas.deskripsi || "",

      jenis_tugas: tugas.jenis_tugas || "",

      link_kuis: tugas.link_kuis?.url_kuis || "",

      tenggat_waktu: formatTanggalInput(
        tugas.tenggat_waktu
      ),

      penerima: sudahDigunakan
        ? []
        : (tugas.sasaran_tugas || [])
            .map((item) => item.id_kelas)
            .filter(Boolean),

      lampiran: [],

      fileLama: sudahDigunakan
        ? []
        : [...(tugas.file_tugas || [])],

      hapus_file: [],
    });

    setError({});
    setPesanError("");
    setFormTerbuka(true);
    setDropdownKelas(false);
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
  // SUBMIT FORM
  // ----------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (!validasiForm()) return;

    setPesanError("");

    try {
      // Upload file baru jika ada
      const fileTugas = await uploadLampiran();

      const dataTugas = {
        judul: form.judul.trim(),

        deskripsi: form.deskripsi.trim(),

        jenis_tugas: form.jenis_tugas,

        link_kuis: form.link_kuis.trim(),

        tenggat_waktu: form.tenggat_waktu
          ? new Date(form.tenggat_waktu).toISOString()
          : null,

        penerima: form.penerima,

        file_tugas: fileTugas,
      };

      if (tugasEdit) {
        // Edit tugas
        await editMutation.mutateAsync({
          id_tugas: tugasEdit.id_tugas,

          data: {
            ...dataTugas,
            hapus_file: form.hapus_file,
          },
        });
      } else {
        // Buat tugas
        await buatMutation.mutateAsync(dataTugas);
      }

      resetForm();

      setTugasDetail(null);

    } catch (err) {
      setPesanError(getErrorMessage(err));
    }
  };

  // ----------------------------------------
  // NAMA KELAS
  // ----------------------------------------

  const getNamaKelas = (tugas) => {
    return (tugas.sasaran_tugas || [])
      .map((item) => item.kelas?.nama_kelas)
      .filter(Boolean);
  };

  // ----------------------------------------
  // DETAIL TUGAS
  // ----------------------------------------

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
            <h1 className="text-2xl font-bold text-gray-900">
              Tugas
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Kelola dan buat tugas untuk kelas yang kamu ajar.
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
        {/* FORM BUAT / EDIT */}
        {/* ================================= */}

        {formTerbuka && (

          <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

            <div className="mb-6 flex items-center justify-between border-b pb-4">

              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {tugasEdit ? "Edit Tugas" : "Buat Tugas Baru"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Lengkapi informasi tugas.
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
                  onChange={(e) =>
                    ubahForm("judul", e.target.value)
                  }
                  disabled={loading}
                  placeholder="Masukkan judul tugas"
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none ${
                    error.judul
                      ? "border-red-500"
                      : "border-gray-300 focus:border-blue-500"
                  }`}
                />

                {error.judul && (
                  <p className="mt-1 text-xs text-red-600">
                    {error.judul}
                  </p>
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
                  onChange={(e) =>
                    ubahForm("deskripsi", e.target.value)
                  }
                  disabled={loading}
                  placeholder="Tuliskan deskripsi tugas"
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none ${
                    error.deskripsi
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                />

                {error.deskripsi && (
                  <p className="mt-1 text-xs text-red-600">
                    {error.deskripsi}
                  </p>
                )}
              </div>

              {/* JENIS TUGAS */}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Jenis Tugas *
                </label>

                <select
                  value={form.jenis_tugas}
                  onChange={(e) =>
                    ubahForm("jenis_tugas", e.target.value)
                  }
                  disabled={loading || Boolean(
                    tugasEdit &&
                    ((tugasEdit._count?.pengumpulan_tugas || 0) > 0 ||
                     (tugasEdit._count?.percobaan_kuis || 0) > 0)
                  )}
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
                    Link Tugas {form.jenis_tugas === "Esai" ? "*" : "(Opsional)"}
                  </label>

                  <input
                    type="url"
                    value={form.link_kuis}
                    onChange={(e) =>
                      ubahForm("link_kuis", e.target.value)
                    }
                    disabled={loading || Boolean(
                      tugasEdit &&
                      ((tugasEdit._count?.pengumpulan_tugas || 0) > 0 ||
                       (tugasEdit._count?.percobaan_kuis || 0) > 0)
                    )}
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
                  onChange={(e) =>
                    ubahForm("tenggat_waktu", e.target.value)
                  }
                  disabled={loading}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
                />

                {error.tenggat_waktu && (
                  <p className="mt-1 text-xs text-red-600">
                    {error.tenggat_waktu}
                  </p>
                )}
              </div>

              {/* PENERIMA */}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Penerima / Kelas *
                </label>

                <button
                  type="button"
                  onClick={() => setDropdownKelas(!dropdownKelas)}
                  disabled={loading || Boolean(
                    tugasEdit &&
                    ((tugasEdit._count?.pengumpulan_tugas || 0) > 0 ||
                     (tugasEdit._count?.percobaan_kuis || 0) > 0)
                  )}
                  className="flex w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
                >
                  <span>
                    {form.penerima.length > 0
                      ? `${form.penerima.length} kelas dipilih`
                      : "Pilih kelas penerima"}
                  </span>

                  <span>⌄</span>
                </button>

             {dropdownKelas && (
  <div className="mt-2 rounded-lg border border-gray-200 bg-white p-3">

    {loadingKelas ? (
      <p className="text-sm text-gray-500">
        Memuat kelas...
      </p>
    ) : errorKelas ? (
      <div className="text-sm text-red-600">
        <p>{getErrorMessage(kesalahanKelas)}</p>

        <button
          type="button"
          onClick={() => refetchKelas()}
          className="mt-2 text-blue-600 underline"
        >
          Coba lagi
        </button>
      </div>
    ) : daftarKelas.length === 0 ? (
      <p className="text-sm text-gray-500">
        Kamu belum memiliki kelas.
      </p>
    ) : (
      daftarKelas.map((kelas) => (
        <label
          key={kelas.id_kelas}
          className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm hover:bg-blue-50"
        >
          <input
            type="checkbox"
            checked={form.penerima.includes(kelas.id_kelas)}
            onChange={() => handlePilihKelas(kelas.id_kelas)}
            disabled={loading}
          />

          <span>{kelas.nama_kelas}</span>
        </label>
      ))
    )}

  </div>
)}

                {form.penerima.length > 0 && (

                  <div className="mt-3 flex flex-wrap gap-2">

                    {daftarKelas
                      .filter((kelas) =>
                        form.penerima.includes(kelas.id_kelas)
                      )
                      .map((kelas) => (

                        <span
                          key={kelas.id_kelas}
                          className="rounded-md bg-blue-50 px-2.5 py-1 text-xs text-blue-700"
                        >
                          {kelas.nama_kelas}
                        </span>

                      ))}

                  </div>

                )}

                {error.penerima && (
                  <p className="mt-1 text-xs text-red-600">
                    {error.penerima}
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
                          onClick={() =>
                            hapusLampiranLama(file.id_file)
                          }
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
                  disabled={loading || loadingKelas}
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
              <h2 className="font-semibold text-gray-900">
                Daftar Tugas
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Semua tugas yang telah kamu buat.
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

              <h3 className="font-semibold text-gray-800">
                Belum Ada Tugas
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Tugas yang kamu buat akan ditampilkan di sini.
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

                <div
                  key={tugas.id_tugas}
                  className="px-5 py-5"
                >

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
                            Penerima:
                          </span>{" "}
                          {tugas.sasaran_tugas?.length || 0} kelas
                        </p>

                      </div>

                      {/* KELAS */}

                      <div className="mt-3 flex flex-wrap gap-2">

                        {getNamaKelas(tugas).map((nama, index) => (

                          <span
                            key={`${tugas.id_tugas}-${index}`}
                            className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-600"
                          >
                            {nama}
                          </span>

                        ))}

                      </div>

                    </div>

                    {/* ACTION */}

                    <div className="flex shrink-0 gap-2">

                      <button
                        type="button"
                        onClick={() => handleDetail(tugas)}
                        className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
                      >
                        Detail
                      </button>

                      <button
                        type="button"
                        onClick={() => bukaEdit(tugas)}
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Edit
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
      {/* MODAL DETAIL */}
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

            {/* HEADER */}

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

            {/* BODY */}

            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">

              {/* JUDUL */}

              <div>
                <p className="text-xs font-medium text-gray-400">
                  JUDUL TUGAS
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {tugasDetail.judul}
                </p>
              </div>

              {/* DESKRIPSI */}

              <div>
                <p className="text-xs font-medium text-gray-400">
                  DESKRIPSI
                </p>

                <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
                  {tugasDetail.deskripsi || "-"}
                </p>
              </div>

              {/* JENIS */}

              <div>
                <p className="text-xs font-medium text-gray-400">
                  JENIS TUGAS
                </p>

                <p className="mt-1 text-sm text-gray-700">
                  {tugasDetail.jenis_tugas}
                </p>
              </div>

              {/* STATUS */}

              <div>
                <p className="text-xs font-medium text-gray-400">
                  STATUS
                </p>

                <p className="mt-1 text-sm text-gray-700">
                  {tugasDetail.status || "DRAF"}
                </p>
              </div>

              {/* TANGGAL */}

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

              {/* LINK */}

              <div>
                <p className="text-xs font-medium text-gray-400">
                  LINK TUGAS
                </p>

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

              {/* PENERIMA */}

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

                    <p className="text-sm text-gray-500">
                      Tidak ada penerima.
                    </p>

                  )}

                </div>
              </div>

              {/* LAMPIRAN */}

              <div>
                <p className="text-xs font-medium text-gray-400">
                  LAMPIRAN
                </p>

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

            {/* FOOTER */}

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

    </div>
  );
}

export default TugasGuru;
ingat untuk sasaran dihapus saja karena nantinya akan menggunkan use params yaitu kelas yang dimasuki jadi untuk sasaran dihapus baik input atau edit


ini coostome hook yang dipakai kalau ada yang perlu diubah bisa kamu ganti 
import api from "../api";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import useKelasGuru from "./KelasGuru";

// ==========================================
// QUERY KEY
// ==========================================

export const tugasKeys = {
  all: ["tugas-guru"],
};

// ==========================================
// 1. AMBIL TUGAS
// ==========================================

export const useAmbilTugas = () => {
  return useQuery({
    queryKey: tugasKeys.all,

    queryFn: async () => {
      const response = await api.get("/TugasGuru");

      return response.data;
    },
  });
};

// ==========================================
// 2. GUNAKAN DATA KELAS GLOBAL
// ==========================================

export const useAmbilKelasTugas = () => {
  return useKelasGuru();
};

// ==========================================
// 3. BUAT TUGAS
// ==========================================

export const useBuatTugas = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data) => {
      const response = await api.post(
        "/TugasGuru/BuatTugas",
        data
      );

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: tugasKeys.all,
      });
    },
  });
};

// ==========================================
// 4. EDIT TUGAS
// ==========================================

export const useEditTugas = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id_tugas, data }) => {
      const response = await api.put(
        `/TugasGuru/EditTugas/${id_tugas}`,
        data
      );

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: tugasKeys.all,
      });
    },
  });
};



ini routnya  const express = require("express");
const router = express.Router();

const {
  BuatTugas,
  EditTugas,
  AmbilTugas,
} = require("../controller/TugasGuru");

router.get("/", AmbilTugas);
router.post("/BuatTugas", BuatTugas);
router.put("/EditTugas/:id_tugas", EditTugas);

module.exports = router;


ini servernya

app.use('/TugasGuru', middleware,TugasGuru);



const { randomUUID } = require("crypto");
const prisma = require("../config/prisma.config");
const cloudinary = require("../config/Cloudinary.config");

// ==========================================
// KONFIGURASI
// ==========================================

const JENIS_TUGAS = [
  "Kuis",
  "Esai",
  "Jawaban Teks",
  "Berkas",
];

const FORMAT_FILE_DIIZINKAN = [
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "doc",
  "docx",
];

const MAKSIMAL_FILE = 5;
const MAKSIMAL_UKURAN = 10 * 1024 * 1024;

// ==========================================
// HELPER
// ==========================================

const ambilIdentitasGuru = (req) => {
  const id_pengguna = req.user?.id_pengguna;
  const peran = req.user?.peran ?? req.user?.role;

  if (!id_pengguna) {
    return {
      error: {
        status: 401,
        message: "Silakan login kembali.",
      },
    };
  }

  if (peran !== "GURU") {
    return {
      error: {
        status: 403,
        message: "Hanya guru yang dapat mengelola tugas.",
      },
    };
  }

  return { id_pengguna };
};

const validasiLink = (link) => {
  if (!link) return true;

  try {
    const url = new URL(link);

    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
};

const validasiPenerima = (penerima) => {
  if (!Array.isArray(penerima) || penerima.length === 0) {
    return null;
  }

  if (
    penerima.some(
      (id) => typeof id !== "string" || !id.trim()
    )
  ) {
    return null;
  }

  return [...new Set(penerima.map((id) => id.trim()))];
};

// Memastikan semua kelas dimiliki guru
const cekKepemilikanKelas = async (id_pengguna, idKelas) => {
  const kelas = await prisma.kelas.findMany({
    where: {
      id_guru: id_pengguna,
      id_kelas: {
        in: idKelas,
      },
    },
    select: {
      id_kelas: true,
      nama_kelas: true,
    },
  });

  return kelas.length === idKelas.length;
};

// Memeriksa file baru dari Cloudinary
const verifikasiFile = async (daftarFile) => {
  if (!Array.isArray(daftarFile)) {
    throw new Error("Format file tugas harus berupa array.");
  }

  const hasil = [];

  for (const file of daftarFile) {
    if (
      !file ||
      typeof file.public_id !== "string" ||
      !file.public_id.trim()
    ) {
      throw new Error("Public ID file tidak valid.");
    }

    if (!["image", "raw"].includes(file.resource_type)) {
      throw new Error("Tipe resource file tidak valid.");
    }

    if (
      typeof file.nama_file !== "string" ||
      !file.nama_file.trim()
    ) {
      throw new Error("Nama file tidak valid.");
    }

    const nama_file = file.nama_file.trim();

    if (nama_file.length > 255) {
      throw new Error("Nama file maksimal 255 karakter.");
    }

    let dataCloudinary;

    try {
      dataCloudinary = await cloudinary.api.resource(
        file.public_id.trim(),
        {
          resource_type: file.resource_type,
          type: "upload",
        }
      );
    } catch {
      throw new Error(
        "File tidak ditemukan atau tidak valid di Cloudinary."
      );
    }

    const format = dataCloudinary.format?.toLowerCase();

    if (!FORMAT_FILE_DIIZINKAN.includes(format)) {
      throw new Error(
        `Format file ${format || "tidak diketahui"} tidak diizinkan.`
      );
    }

    if (dataCloudinary.bytes > MAKSIMAL_UKURAN) {
      throw new Error(
        `${nama_file} melebihi batas ukuran 10 MB.`
      );
    }

    if (!dataCloudinary.secure_url) {
      throw new Error("URL file Cloudinary tidak tersedia.");
    }

    hasil.push({
      nama_file,
      alamat_file: dataCloudinary.secure_url,
      jenis_file: format,
      ukuran_file: dataCloudinary.bytes,
    });
  }

  return hasil;
};

// Format data tugas untuk frontend

const includeTugas = {
  file_tugas: true,
  link_kuis: true,

  sasaran_tugas: {
    include: {
      kelas: {
        select: {
          id_kelas: true,
          nama_kelas: true,
          deskripsi: true,
        },
      },
    },
  },

  _count: {
    select: {
      pengumpulan_tugas: true,
      percobaan_kuis: true,
    },
  },
};

// ==========================================
// 1. BUAT TUGAS
// ==========================================

const BuatTugas = async (req, res) => {
  try {
    const identitas = ambilIdentitasGuru(req);

    if (identitas.error) {
      return res.status(identitas.error.status).json({
        message: identitas.error.message,
      });
    }

    const { id_pengguna } = identitas;

    const {
      judul,
      deskripsi,
      jenis_tugas,
      link_kuis,
      file_tugas = [],
      tenggat_waktu,
      penerima,
    } = req.body;

    // Validasi judul
    if (
      typeof judul !== "string" ||
      !judul.trim() ||
      judul.trim().length > 150
    ) {
      return res.status(400).json({
        message: "Judul wajib diisi dan maksimal 150 karakter.",
      });
    }

    // Validasi deskripsi
    if (
      typeof deskripsi !== "string" ||
      !deskripsi.trim()
    ) {
      return res.status(400).json({
        message: "Deskripsi tugas wajib diisi.",
      });
    }

    // Validasi jenis tugas
    if (!JENIS_TUGAS.includes(jenis_tugas)) {
      return res.status(400).json({
        message: "Jenis tugas tidak valid.",
        jenis_yang_diizinkan: JENIS_TUGAS,
      });
    }

    // Validasi link
    const link = typeof link_kuis === "string"
      ? link_kuis.trim()
      : "";

    if (link.length > 1000 || !validasiLink(link)) {
      return res.status(400).json({
        message: "Format link tidak valid atau terlalu panjang.",
      });
    }

    if (jenis_tugas === "Esai" && !link) {
      return res.status(400).json({
        message: "Link wajib diisi untuk tugas Esai.",
      });
    }

    // Validasi penerima
    const idKelas = validasiPenerima(penerima);

    if (!idKelas) {
      return res.status(400).json({
        message: "Pilih minimal satu kelas penerima.",
      });
    }

    const kelasValid = await cekKepemilikanKelas(
      id_pengguna,
      idKelas
    );

    if (!kelasValid) {
      return res.status(403).json({
        message: "Terdapat kelas yang bukan milik Anda.",
      });
    }

    // Validasi tenggat
    let tenggat = null;

    if (tenggat_waktu) {
      tenggat = new Date(tenggat_waktu);

      if (
        Number.isNaN(tenggat.getTime()) ||
        tenggat <= new Date()
      ) {
        return res.status(400).json({
          message: "Tenggat harus berupa tanggal di masa depan.",
        });
      }
    }

    // Validasi file
    if (!Array.isArray(file_tugas) || file_tugas.length > MAKSIMAL_FILE) {
      return res.status(400).json({
        message: "Maksimal 5 file lampiran.",
      });
    }

    const fileTerverifikasi = await verifikasiFile(file_tugas);

    // Simpan tugas beserta seluruh relasi
    const tugasBaru = await prisma.tugas.create({
      data: {
        id_tugas: randomUUID(),
        id_guru: id_pengguna,
        judul: judul.trim(),
        deskripsi: deskripsi.trim(),
        jenis_tugas,
        tenggat_waktu: tenggat,
        dibuat_pada: new Date(),

        ...(link && {
          link_kuis: {
            create: {
              url_kuis: link,
            },
          },
        }),

        ...(fileTerverifikasi.length > 0 && {
          file_tugas: {
            create: fileTerverifikasi,
          },
        }),

        sasaran_tugas: {
          create: idKelas.map((id_kelas) => ({
            id_sasaran: randomUUID(),
            id_kelas,
          })),
        },
      },
      include: includeTugas,
    });

    return res.status(201).json({
      message: "Tugas berhasil dibuat.",
      data: tugasBaru,
    });

  } catch (error) {
    console.error("ERROR BUAT TUGAS:", error);

    return res.status(500).json({
      message: error.message || "Gagal membuat tugas.",
    });
  }
};

// ==========================================
// 2. EDIT TUGAS
// ==========================================

const EditTugas = async (req, res) => {
  try {
    const identitas = ambilIdentitasGuru(req);

    if (identitas.error) {
      return res.status(identitas.error.status).json({
        message: identitas.error.message,
      });
    }

    const { id_pengguna } = identitas;
    const { id_tugas } = req.params;

    if (!id_tugas) {
      return res.status(400).json({
        message: "ID tugas wajib diberikan.",
      });
    }

    // Cari tugas dan pastikan milik guru
    const tugasLama = await prisma.tugas.findFirst({
      where: {
        id_tugas,
        id_guru: id_pengguna,
      },
      include: {
        ...includeTugas,
        _count: {
          select: {
            pengumpulan_tugas: true,
            percobaan_kuis: true,
          },
        },
      },
    });

    if (!tugasLama) {
      return res.status(404).json({
        message: "Tugas tidak ditemukan atau bukan milik Anda.",
      });
    }

    const {
      judul,
      deskripsi,
      jenis_tugas,
      link_kuis,
      tenggat_waktu,
      penerima,
      file_tugas,
      hapus_file = [],
    } = req.body;

    // Pastikan ada data yang dikirim
    const adaPerubahan = [
      judul,
      deskripsi,
      jenis_tugas,
      link_kuis,
      tenggat_waktu,
      penerima,
      file_tugas,
      hapus_file,
    ].some((value) => value !== undefined);

    if (!adaPerubahan) {
      return res.status(400).json({
        message: "Tidak ada data yang ingin diperbarui.",
      });
    }

    // Jangan mengubah struktur tugas yang sudah digunakan siswa
    const perubahanStruktur =
      jenis_tugas !== undefined ||
      link_kuis !== undefined ||
      penerima !== undefined ||
      hapus_file.length > 0 ||
      (Array.isArray(file_tugas) && file_tugas.length > 0);

    if (
      perubahanStruktur &&
      (tugasLama._count.pengumpulan_tugas > 0 ||
        tugasLama._count.percobaan_kuis > 0)
    ) {
      return res.status(409).json({
        message:
          "Tugas sudah digunakan siswa. Perubahan jenis, link, penerima, dan lampiran tidak diizinkan.",
      });
    }

    // Validasi judul
    if (judul !== undefined) {
      if (
        typeof judul !== "string" ||
        !judul.trim() ||
        judul.trim().length > 150
      ) {
        return res.status(400).json({
          message: "Judul wajib diisi dan maksimal 150 karakter.",
        });
      }
    }

    // Validasi deskripsi
    if (deskripsi !== undefined) {
      if (
        typeof deskripsi !== "string" ||
        !deskripsi.trim()
      ) {
        return res.status(400).json({
          message: "Deskripsi tidak boleh kosong.",
        });
      }
    }

    // Validasi jenis
    const jenisBaru = jenis_tugas ?? tugasLama.jenis_tugas;

    if (!JENIS_TUGAS.includes(jenisBaru)) {
      return res.status(400).json({
        message: "Jenis tugas tidak valid.",
      });
    }

    // Validasi link
    let linkBaru = tugasLama.link_kuis?.url_kuis ?? "";

    if (link_kuis !== undefined) {
      if (typeof link_kuis !== "string") {
        return res.status(400).json({
          message: "Link harus berupa teks.",
        });
      }

      linkBaru = link_kuis.trim();

      if (linkBaru.length > 1000 || !validasiLink(linkBaru)) {
        return res.status(400).json({
          message: "Format link tidak valid.",
        });
      }
    }

    if (jenisBaru === "Esai" && !linkBaru) {
      return res.status(400).json({
        message: "Link wajib diisi untuk tugas Esai.",
      });
    }

    // Validasi tenggat
    let tenggatBaru = tugasLama.tenggat_waktu;

    if (tenggat_waktu !== undefined) {
      if (tenggat_waktu === null || tenggat_waktu === "") {
        tenggatBaru = null;
      } else {
        tenggatBaru = new Date(tenggat_waktu);

        if (
          Number.isNaN(tenggatBaru.getTime()) ||
          tenggatBaru <= new Date()
        ) {
          return res.status(400).json({
            message: "Tenggat harus berupa tanggal di masa depan.",
          });
        }
      }
    }

    // Validasi penerima jika dikirim
    let idKelasBaru = null;

    if (penerima !== undefined) {
      idKelasBaru = validasiPenerima(penerima);

      if (!idKelasBaru) {
        return res.status(400).json({
          message: "Penerima harus berisi minimal satu kelas.",
        });
      }

      const kelasValid = await cekKepemilikanKelas(
        id_pengguna,
        idKelasBaru
      );

      if (!kelasValid) {
        return res.status(403).json({
          message: "Terdapat kelas yang bukan milik Anda.",
        });
      }
    }

    // Validasi daftar file yang akan dihapus
    if (!Array.isArray(hapus_file)) {
      return res.status(400).json({
        message: "Format hapus_file harus berupa array.",
      });
    }

    const idFileHapus = [...new Set(hapus_file)];

    if (
      idFileHapus.some(
        (id) => typeof id !== "string" || !id.trim()
      )
    ) {
      return res.status(400).json({
        message: "ID file tidak valid.",
      });
    }

    const fileYangDihapus = tugasLama.file_tugas.filter(
      (file) => idFileHapus.includes(file.id_file)
    );

    if (fileYangDihapus.length !== idFileHapus.length) {
      return res.status(403).json({
        message: "Terdapat file yang bukan milik tugas ini.",
      });
    }

    // Verifikasi file baru
    const daftarFileBaru = file_tugas ?? [];

    if (!Array.isArray(daftarFileBaru)) {
      return res.status(400).json({
        message: "Format file_tugas harus berupa array.",
      });
    }

    const jumlahFileAkhir =
      tugasLama.file_tugas.length -
      idFileHapus.length +
      daftarFileBaru.length;

    if (jumlahFileAkhir > MAKSIMAL_FILE) {
      return res.status(400).json({
        message: "Maksimal 5 file lampiran.",
      });
    }

    const fileTerverifikasi = await verifikasiFile(daftarFileBaru);

    // Siapkan data perubahan
    const dataUpdate = {};

    if (judul !== undefined) {
      dataUpdate.judul = judul.trim();
    }

    if (deskripsi !== undefined) {
      dataUpdate.deskripsi = deskripsi.trim();
    }

    if (jenis_tugas !== undefined) {
      dataUpdate.jenis_tugas = jenisBaru;
    }

    if (tenggat_waktu !== undefined) {
      dataUpdate.tenggat_waktu = tenggatBaru;
    }

    // Update seluruh relasi dalam satu transaksi
    const tugasDiperbarui = await prisma.$transaction(
      async (tx) => {
        await tx.tugas.update({
          where: { id_tugas },
          data: dataUpdate,
        });

        // Ganti penerima hanya jika dikirim
        if (idKelasBaru !== null) {
          await tx.sasaran_tugas.deleteMany({
            where: { id_tugas },
          });

          await tx.sasaran_tugas.createMany({
            data: idKelasBaru.map((id_kelas) => ({
              id_sasaran: randomUUID(),
              id_tugas,
              id_kelas,
            })),
          });
        }

        // Hapus lampiran yang dipilih
        if (idFileHapus.length > 0) {
          await tx.file_tugas.deleteMany({
            where: {
              id_tugas,
              id_file: { in: idFileHapus },
            },
          });
        }

        // Tambahkan lampiran baru
        if (fileTerverifikasi.length > 0) {
          await tx.file_tugas.createMany({
            data: fileTerverifikasi.map((file) => ({
              id_file: randomUUID(),
              id_tugas,
              ...file,
            })),
          });
        }

        // Perbarui atau hapus link
        if (link_kuis !== undefined) {
          if (linkBaru) {
            await tx.link_kuis.upsert({
              where: { id_tugas },
              create: {
                id_link_kuis: randomUUID(),
                id_tugas,
                url_kuis: linkBaru,
              },
              update: {
                url_kuis: linkBaru,
              },
            });
          } else {
            await tx.link_kuis.deleteMany({
              where: { id_tugas },
            });
          }
        }

        return tx.tugas.findUnique({
          where: { id_tugas },
          include: includeTugas,
        });
      }
    );

    return res.status(200).json({
      message: "Tugas berhasil diperbarui.",
      data: tugasDiperbarui,
    });

  } catch (error) {
    console.error("ERROR EDIT TUGAS:", error);

    return res.status(500).json({
      message: error.message || "Gagal memperbarui tugas.",
    });
  }
};

// ==========================================
// 3. AMBIL TUGAS GURU
// ==========================================

const AmbilTugas = async (req, res) => {
  try {
    const identitas = ambilIdentitasGuru(req);

    if (identitas.error) {
      return res.status(identitas.error.status).json({
        message: identitas.error.message,
      });
    }

    const { id_pengguna } = identitas;

    const daftarTugas = await prisma.tugas.findMany({
      where: {
        id_guru: id_pengguna,
      },
      include: includeTugas,
      orderBy: {
        dibuat_pada: "desc",
      },
    });

    return res.status(200).json({
      message: "Berhasil mengambil tugas.",
      jumlah: daftarTugas.length,
      data: daftarTugas,
    });

  } catch (error) {
    console.error("ERROR AMBIL TUGAS:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat mengambil tugas.",
    });
  }
};

module.exports = {
  BuatTugas,
  EditTugas,
  AmbilTugas,
};



// untuk_penilaian tuags sendiri nantinya akan berisi data siswa yang sudah mengumpukan tugas dan yang belum akan ada dibawahnya 

// kalau yang sudah mengumpukan kita akan ada tombol nilai yang dimana akan berisi informasi murid dari tugas dan nama ,ada juga file yang dikirim siswa dan juga ada deskrpsi dari siswa setelah itu akan ada umpan balik dari guru dan penilaian dari guru

// untuk yang sudah dinilai akan ditaruh diatasnya yang sudah dinilai jadi harus di bagi yang belum mengumpulkan ,yang sudah mengumpulkan dan juga yang sudah dinilai



generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
}

model anggota_kelas {
  id_anggota     String    @id @db.Char(36)
  id_kelas       String    @db.Char(36)
  id_siswa       String    @db.Char(36)
  bergabung_pada DateTime? @default(now()) @db.DateTime(0)
  kelas          kelas     @relation(fields: [id_kelas], references: [id_kelas], onDelete: NoAction, onUpdate: NoAction, map: "anggota_kelas_ibfk_1")
  pengguna       pengguna  @relation(fields: [id_siswa], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "anggota_kelas_ibfk_2")

  @@unique([id_kelas, id_siswa], map: "id_kelas")
  @@index([id_siswa], map: "id_siswa")
}

model jawaban_soal {
  id_jawaban     String         @id @db.Char(36)
  id_percobaan   String         @db.Char(36)
  id_soal        String         @db.VarChar(50)
  jawaban        Json?
  benar          Boolean?
  poin_diperoleh Decimal?       @default(0.00) @db.Decimal(6, 2)
  percobaan_kuis percobaan_kuis @relation(fields: [id_percobaan], references: [id_percobaan], onDelete: NoAction, onUpdate: NoAction, map: "jawaban_soal_ibfk_1")

  @@unique([id_percobaan, id_soal], map: "id_percobaan")
}

model kelas {
  id_kelas       String           @id @db.Char(36)
  id_guru        String           @db.Char(36)
  nama_kelas     String           @db.VarChar(100)
  deskripsi      String?          @db.Text
  kode_gabung    String           @unique(map: "kode_gabung") @db.VarChar(20)
  dibuat_pada    DateTime?        @default(now()) @db.DateTime(0)
  maksimal_murid Int              @default(200)
  anggota_kelas  anggota_kelas[]
  pengguna       pengguna         @relation(fields: [id_guru], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "kelas_ibfk_1")
  sasaran_materi sasaran_materi[]
  sasaran_tugas  sasaran_tugas[]

  @@index([id_guru], map: "id_guru")
}

model materi {
  id_materi      String           @id @db.Char(36)
  id_guru        String           @db.Char(36)
  judul          String           @db.VarChar(150)
  deskripsi      String?          @db.Text
  alamat_file    String?          @db.VarChar(500)
  jenis_file     String?          @db.VarChar(30)
  dibuat_pada    DateTime?        @default(now()) @db.DateTime(0)
  pengguna       pengguna         @relation(fields: [id_guru], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "materi_ibfk_1")
  sasaran_materi sasaran_materi[]

  @@index([id_guru], map: "id_guru")
}

model modul_belajar {
  id_modul    String      @id @db.Char(36)
  judul       String      @db.VarChar(100)
  deskripsi   String?     @db.Text
  gambar      String?     @db.VarChar(500)
  dibuat_pada DateTime?   @default(now()) @db.DateTime(0)
  pelajaran   pelajaran[]
}

model paket_soal {
  id_paket_soal String    @id @db.Char(36)
  id_tugas      String    @unique(map: "id_tugas") @db.Char(36)
  versi_skema   Int?      @default(1)
  konten_soal   Json
  kunci_jawaban Json
  dibuat_pada   DateTime? @default(now()) @db.DateTime(0)
  tugas         tugas     @relation(fields: [id_tugas], references: [id_tugas], onDelete: NoAction, onUpdate: NoAction, map: "paket_soal_ibfk_1")
}

model pelajaran {
  id_pelajaran         String                 @id @db.Char(36)
  id_modul             String                 @db.Char(36)
  judul                String                 @db.VarChar(150)
  deskripsi            String?                @db.Text
  urutan               Int?                   @default(1)
  konten               Json?
  modul_belajar        modul_belajar          @relation(fields: [id_modul], references: [id_modul], onDelete: NoAction, onUpdate: NoAction, map: "pelajaran_ibfk_1")
  perkembangan_belajar perkembangan_belajar[]

  @@index([id_modul], map: "id_modul")
}

enum Peran {
  GURU
  MURID
}

model pengguna {
  id_pengguna          String                 @id @default(uuid()) @db.Char(36)
  nama                 String                 @db.VarChar(100)
  email                String                 @unique(map: "email") @db.VarChar(150)
  id_google            String?                @unique(map: "id_google") @db.VarChar(255)
  alamat               String?                @db.Text
   foto_profil   String?       @db.VarChar(255)
  umur                 Int?
   peran       Peran
  nomor_telepon        String?                @db.VarChar(20)
  dibuat_pada          DateTime?              @default(now()) @db.DateTime(0)
  password             String?                @db.VarChar(255)
  anggota_kelas        anggota_kelas[]
  kelas                kelas[]
  materi               materi[]
  pengguna_peran       pengguna_peran[]
  pengumpulan_tugas    pengumpulan_tugas[]
  penilaian            penilaian[]
  percobaan_kuis       percobaan_kuis[]
  perkembangan_belajar perkembangan_belajar[]
  sasaran_materi       sasaran_materi[]
  sasaran_tugas        sasaran_tugas[]
  tugas                tugas[]
  pesan_tugas pesan_tugas[] @relation("PengirimPesanTugas")
}

model pengguna_peran {
  id_pengguna String   @db.Char(36)
  id_peran    Int
  pengguna    pengguna @relation(fields: [id_pengguna], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "pengguna_peran_ibfk_1")
  peran       peran    @relation(fields: [id_peran], references: [id_peran], onDelete: NoAction, onUpdate: NoAction, map: "pengguna_peran_ibfk_2")

  @@id([id_pengguna, id_peran])
  @@index([id_peran], map: "id_peran")
}

model pengumpulan_tugas {
  id_pengumpulan   String     @id @db.Char(36)
  id_tugas         String     @db.Char(36)
  id_siswa         String     @db.Char(36)
  jawaban_teks     String?    @db.Text
  alamat_file      String?    @db.VarChar(500)
  status           String?    @default("DIKUMPULKAN") @db.VarChar(30)
  pesan_tugas pesan_tugas[]
  dikumpulkan_pada DateTime?  @default(now()) @db.DateTime(0)
  tugas            tugas      @relation(fields: [id_tugas], references: [id_tugas], onDelete: NoAction, onUpdate: NoAction, map: "pengumpulan_tugas_ibfk_1")
  pengguna         pengguna   @relation(fields: [id_siswa], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "pengumpulan_tugas_ibfk_2")
  penilaian        penilaian?

  @@unique([id_tugas, id_siswa], map: "id_tugas")
  @@index([id_siswa], map: "id_siswa")
}

model penilaian {
  id_penilaian      String            @id @db.Char(36)
  id_pengumpulan    String            @unique(map: "id_pengumpulan") @db.Char(36)
  id_guru           String            @db.Char(36)
  nilai             Decimal           @db.Decimal(6, 2)
  umpan_balik       String?           @db.Text
  dinilai_pada      DateTime?         @default(now()) @db.DateTime(0)
  pengumpulan_tugas pengumpulan_tugas @relation(fields: [id_pengumpulan], references: [id_pengumpulan], onDelete: NoAction, onUpdate: NoAction, map: "penilaian_ibfk_1")
  pengguna          pengguna          @relation(fields: [id_guru], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "penilaian_ibfk_2")

  @@index([id_guru], map: "id_guru")
}

model peran {
  id_peran       Int              @id @default(autoincrement())
  nama_peran     String           @unique(map: "nama_peran") @db.VarChar(30)
  pengguna_peran pengguna_peran[]
}

model percobaan_kuis {
  id_percobaan  String         @id @db.Char(36)
  id_tugas      String         @db.Char(36)
  id_siswa      String         @db.Char(36)
  status        String?        @default("BERLANGSUNG") @db.VarChar(30)
  nilai         Decimal?       @db.Decimal(6, 2)
  waktu_mulai   DateTime?      @default(now()) @db.DateTime(0)
  waktu_selesai DateTime?      @db.DateTime(0)
  jawaban_soal  jawaban_soal[]
  tugas         tugas          @relation(fields: [id_tugas], references: [id_tugas], onDelete: NoAction, onUpdate: NoAction, map: "percobaan_kuis_ibfk_1")
  pengguna      pengguna       @relation(fields: [id_siswa], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "percobaan_kuis_ibfk_2")

  @@index([id_siswa], map: "id_siswa")
  @@index([id_tugas], map: "id_tugas")
}

model perkembangan_belajar {
  id_perkembangan   String    @id @db.Char(36)
  id_siswa          String    @db.Char(36)
  id_pelajaran      String    @db.Char(36)
  status            String?   @default("BELUM_DIMULAI") @db.VarChar(30)
  diselesaikan_pada DateTime? @db.DateTime(0)
  pengguna          pengguna  @relation(fields: [id_siswa], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "perkembangan_belajar_ibfk_1")
  pelajaran         pelajaran @relation(fields: [id_pelajaran], references: [id_pelajaran], onDelete: NoAction, onUpdate: NoAction, map: "perkembangan_belajar_ibfk_2")

  @@unique([id_siswa, id_pelajaran], map: "id_siswa")
  @@index([id_pelajaran], map: "id_pelajaran")
}

/// This table contains check constraints and requires additional setup for migrations. Visit https://pris.ly/d/check-constraints for more info.
model sasaran_materi {
  id_sasaran_materi String    @id @db.Char(36)
  id_materi         String    @db.Char(36)
  id_kelas          String?   @db.Char(36)
  id_siswa          String?   @db.Char(36)
  materi            materi    @relation(fields: [id_materi], references: [id_materi], onDelete: NoAction, onUpdate: NoAction, map: "sasaran_materi_ibfk_1")
  kelas             kelas?    @relation(fields: [id_kelas], references: [id_kelas], onDelete: NoAction, onUpdate: NoAction, map: "sasaran_materi_ibfk_2")
  pengguna          pengguna? @relation(fields: [id_siswa], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "sasaran_materi_ibfk_3")

  @@index([id_kelas], map: "id_kelas")
  @@index([id_materi], map: "id_materi")
  @@index([id_siswa], map: "id_siswa")
}

/// This table contains check constraints and requires additional setup for migrations. Visit https://pris.ly/d/check-constraints for more info.
model sasaran_tugas {
  id_sasaran String    @id @db.Char(36)
  id_tugas   String    @db.Char(36)
  id_kelas   String?   @db.Char(36)
  id_siswa   String?   @db.Char(36)
  tugas      tugas     @relation(fields: [id_tugas], references: [id_tugas], onDelete: NoAction, onUpdate: NoAction, map: "sasaran_tugas_ibfk_1")
  kelas      kelas?    @relation(fields: [id_kelas], references: [id_kelas], onDelete: NoAction, onUpdate: NoAction, map: "sasaran_tugas_ibfk_2")
  pengguna   pengguna? @relation(fields: [id_siswa], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "sasaran_tugas_ibfk_3")

  @@index([id_kelas], map: "id_kelas")
  @@index([id_siswa], map: "id_siswa")
  @@index([id_tugas], map: "id_tugas")
}



model pesan_tugas {
  id_pesan       String            @id @default(uuid()) @db.Char(36)
  id_pengumpulan String            @db.Char(36)
  id_pengirim    String            @db.Char(36)
  isi_pesan      String            @db.Text
  dikirim_pada   DateTime?         @default(now()) @db.DateTime(0)

  pengumpulan    pengumpulan_tugas @relation(fields: [id_pengumpulan], references: [id_pengumpulan], onDelete: Cascade)
  pengirim       pengguna          @relation("PengirimPesanTugas", fields: [id_pengirim], references: [id_pengguna], onDelete: NoAction)

  @@index([id_pengumpulan])
  @@index([id_pengirim])
}

model tugas {
  id_tugas          String              @id @db.Char(36)
  id_guru           String              @db.Char(36)
  judul             String              @db.VarChar(150)
  deskripsi         String?             @db.Text
  jenis_tugas       String              @db.VarChar(30)
  tenggat_waktu     DateTime?           @db.DateTime(0)
  status            String?             @default("DRAF") @db.VarChar(20)
  dibuat_pada       DateTime?            @default(now()) @db.DateTime(0)

  paket_soal        paket_soal?
  pengumpulan_tugas pengumpulan_tugas[]
  percobaan_kuis    percobaan_kuis[]
  sasaran_tugas     sasaran_tugas[]

  // Relasi tambahan
  file_tugas        file_tugas[]
  link_kuis         link_kuis?

  pengguna          pengguna            @relation(fields: [id_guru], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "tugas_ibfk_1")

  @@index([id_guru], map: "id_guru")
}

model file_tugas {
  id_file      String   @id @default(uuid()) @db.Char(36)
  id_tugas     String   @db.Char(36)
  nama_file    String   @db.VarChar(255)
  alamat_file  String   @db.VarChar(500)
  jenis_file   String?  @db.VarChar(50)
  ukuran_file  Int?
  dibuat_pada  DateTime? @default(now()) @db.DateTime(0)

  tugas        tugas    @relation(fields: [id_tugas], references: [id_tugas], onDelete: Cascade, onUpdate: NoAction)

  @@index([id_tugas])
}


model link_kuis {
  id_link_kuis String    @id @default(uuid()) @db.Char(36)
  id_tugas     String    @unique @db.Char(36)
  url_kuis     String    @db.VarChar(1000)
  dibuat_pada  DateTime? @default(now()) @db.DateTime(0)

  tugas        tugas     @relation(fields: [id_tugas], references: [id_tugas], onDelete: Cascade, onUpdate: NoAction)
}

itu adalah shema yang bisa kamu pelajari jika ada masalah


untuk bagian chat akan berisi chat chat murid  dan guru bisa membalasnya 







tolong buatkan  seprofesinal mungkin dan janagan samapai error kalau bisa ,jangan rumit juga  untuk chat dan penilaian kamu bisa membuatkan set up mulai dari be dan costoomhook fe dan juga ui nya


untuk ui kamu bisa mmebuat dengan flowbite yang sudah aku pakai

aku juga ingin saat edit atau tambah hapus ,harus langsung bisa berubah halamannya jadi tidak usah reload manual atau refresh