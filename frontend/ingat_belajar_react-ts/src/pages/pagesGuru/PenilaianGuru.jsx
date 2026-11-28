
import { useRef, useState } from "react";

// Data contoh siswa yang mengumpulkan tugas
const dataPengumpulan = [
  {
    id: 1,
    nama: "Andi Pratama",
    kelas: "Kelas A",
    tugas: "Tugas Matematika Bab 1",
    waktu: "2026-11-20T09:30",
    file: null,
    deskripsi:
      "Saya sudah mengerjakan semua soal matematika pada bab pertama. Semoga jawaban saya benar.",
  },
  {
    id: 2,
    nama: "Siti Nurhaliza",
    kelas: "Kelas B",
    tugas: "Tugas Bahasa Indonesia",
    waktu: "2026-11-20T13:45",
    file: null,
    deskripsi:
      "Berikut hasil pengerjaan tugas Bahasa Indonesia. Saya sudah membaca materi sebelum mengerjakan.",
  },
  {
    id: 3,
    nama: "Budi Santoso",
    kelas: "Kelas A",
    tugas: "Tugas IPA",
    waktu: "2026-11-21T08:15",
    file: null,
    deskripsi: "Saya mengumpulkan tugas IPA sesuai instruksi yang diberikan.",
  },
];

const formAwal = {
  nilai: "",
  umpanBalik: "",
};

function PenilaianGuru() {
  const [daftarPengumpulan] = useState(dataPengumpulan);
  const [daftarPenilaian, setDaftarPenilaian] = useState([]);

  const [siswaDipilih, setSiswaDipilih] = useState(null);

  const [form, setForm] = useState(formAwal);
  const [error, setError] = useState({});
  const [loading, setLoading] = useState(false);

  const [detailPenilaian, setDetailPenilaian] = useState(null);
  const [editPenilaian, setEditPenilaian] = useState(null);

  const [formEdit, setFormEdit] = useState(formAwal);
  const [errorEdit, setErrorEdit] = useState({});
  const [loadingEdit, setLoadingEdit] = useState(false);

  const [hapusId, setHapusId] = useState(null);

  const fileRef = useRef(null);

  // Format tanggal
  const formatTanggal = (tanggal) => {
    if (!tanggal) return "-";

    return new Date(tanggal).toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // Mengubah input penilaian
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Mengubah input edit
  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setFormEdit((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrorEdit((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Validasi nilai
  const validasi = (data) => {
    const errorBaru = {};
    const nilai = data.nilai.trim();

    if (nilai === "") {
      errorBaru.nilai = "Nilai wajib diisi";
    } else if (!Number.isFinite(Number(nilai))) {
      errorBaru.nilai = "Nilai harus berupa angka";
    } else if (Number(nilai) < 0 || Number(nilai) > 100) {
      errorBaru.nilai = "Nilai harus berada antara 0 sampai 100";
    }

    if (!data.umpanBalik.trim()) {
      errorBaru.umpanBalik = "Umpan balik wajib diisi";
    }

    return errorBaru;
  };

  // Memilih siswa
  const pilihSiswa = (siswa) => {
    setSiswaDipilih(siswa);
    setForm(formAwal);
    setError({});

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  // Membatalkan input penilaian
  const batalPenilaian = () => {
    setForm(formAwal);
    setError({});

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  // Mengirim penilaian
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!siswaDipilih) return;

    const errorBaru = validasi(form);
    setError(errorBaru);

    if (Object.keys(errorBaru).length > 0) return;

    setLoading(true);

    setTimeout(() => {
      const penilaianBaru = {
        ...siswaDipilih,
        nilai: Number(form.nilai),
        umpanBalik: form.umpanBalik.trim(),
        tanggalDinilai: new Date().toISOString(),
      };

      setDaftarPenilaian((prev) => [penilaianBaru, ...prev]);

      setSiswaDipilih(null);
      setForm(formAwal);
      setError({});
      setLoading(false);

      if (fileRef.current) {
        fileRef.current.value = "";
      }
    }, 700);
  };

  // Membuka detail
  const bukaDetail = (penilaian) => {
    setDetailPenilaian(penilaian);
  };

  // Membuka edit
  const bukaEdit = (penilaian) => {
    setEditPenilaian(penilaian);

    setFormEdit({
      nilai: String(penilaian.nilai ?? ""),
      umpanBalik: penilaian.umpanBalik || "",
    });

    setErrorEdit({});
    setDetailPenilaian(null);
  };

  // Menyimpan perubahan nilai
  const handleUbah = (e) => {
    e.preventDefault();

    const errorBaru = validasi(formEdit);
    setErrorEdit(errorBaru);

    if (Object.keys(errorBaru).length > 0) return;

    setLoadingEdit(true);

    setTimeout(() => {
      setDaftarPenilaian((prev) =>
        prev.map((item) =>
          item.id === editPenilaian.id
            ? {
                ...item,
                nilai: Number(formEdit.nilai),
                umpanBalik: formEdit.umpanBalik.trim(),
              }
            : item
        )
      );

      setEditPenilaian(null);
      setFormEdit(formAwal);
      setErrorEdit({});
      setLoadingEdit(false);
    }, 700);
  };

  // Menghapus penilaian
  const handleHapus = () => {
    setDaftarPenilaian((prev) =>
      prev.filter((item) => item.id !== hapusId)
    );

    setHapusId(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Penilaian Guru
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Periksa hasil tugas siswa dan berikan penilaian serta umpan balik.
          </p>
        </div>

        {/* DUA CONTAINER UTAMA */}
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">

          {/* KIRI: DAFTAR PENGUMPULAN */}
          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-5 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-gray-900">
                    Siswa Mengumpulkan
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Pilih siswa untuk mulai memberikan penilaian.
                  </p>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {daftarPengumpulan.length} Siswa
                </span>
              </div>
            </div>

            <div className="max-h-[650px] space-y-3 overflow-y-auto p-4">
              {daftarPengumpulan.length === 0 ? (
                <div className="py-14 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                    <svg
                      className="h-6 w-6 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                      />
                    </svg>
                  </div>
                  <h3 className="font-medium text-gray-800">
                    Data Pengumpulan Kosong
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Belum ada siswa yang mengumpulkan tugas.
                  </p>
                </div>
              ) : (
                daftarPengumpulan.map((siswa) => {
                  const sudahDinilai = daftarPenilaian.some(
                    (item) => item.id === siswa.id
                  );

                  return (
                    <button
                      type="button"
                      key={siswa.id}
                      onClick={() => pilihSiswa(siswa)}
                      className={`w-full rounded-xl border p-4 text-left transition ${
                        siswaDipilih?.id === siswa.id
                          ? "border-blue-400 bg-blue-50 ring-2 ring-blue-100"
                          : "border-gray-200 bg-white hover:border-blue-200 hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                            {siswa.nama
                              .split(" ")
                              .slice(0, 2)
                              .map((kata) => kata[0])
                              .join("")}
                          </div>

                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-semibold text-gray-900">
                              {siswa.nama}
                            </h3>
                            <p className="mt-1 text-xs text-gray-500">
                              {siswa.kelas}
                            </p>
                          </div>
                        </div>

                        {sudahDinilai ? (
                          <span className="shrink-0 rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                            Sudah dinilai
                          </span>
                        ) : (
                          <span className="shrink-0 rounded-full bg-yellow-50 px-2.5 py-1 text-xs font-medium text-yellow-700">
                            Belum dinilai
                          </span>
                        )}
                      </div>

                      <div className="mt-4 space-y-2 border-t border-gray-100 pt-3">
                        <div className="flex items-start gap-2 text-sm">
                          <svg
                            className="mt-0.5 h-4 w-4 shrink-0 text-gray-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="1.8"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                            />
                          </svg>
                          <span className="text-gray-700">
                            {siswa.tugas || "-"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-gray-400">
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="1.8"
                          >
                            <circle cx="12" cy="12" r="9" />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M12 7v5l3 2"
                            />
                          </svg>
                          Dikumpulkan: {formatTanggal(siswa.waktu)}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* KANAN: FORM PENILAIAN */}
          <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-5 py-4">
              <h2 className="text-base font-semibold text-gray-900">
                Berikan Penilaian
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Periksa hasil pekerjaan dan masukkan nilai siswa.
              </p>
            </div>

            {!siswaDipilih ? (
              <div className="flex min-h-[400px] flex-col items-center justify-center px-5 py-12 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                  <svg
                    className="h-7 w-7 text-blue-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 20h9M16.5 3.5a2.12 2.12 0 013 3L8 18l-4 1 1-4 11.5-11.5z"
                    />
                  </svg>
                </div>

                <h3 className="font-semibold text-gray-800">
                  Belum Ada Siswa Dipilih
                </h3>
                <p className="mt-1 max-w-xs text-sm text-gray-500">
                  Pilih salah satu siswa dari daftar pengumpulan untuk mulai
                  memberikan penilaian.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 p-5">

                {/* IDENTITAS SISWA */}
                <div className="rounded-lg border border-blue-100 bg-blue-50/70 p-4">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-blue-700">
                    Informasi Siswa
                  </p>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">Nama Siswa</p>
                      <p className="mt-1 text-sm font-semibold text-gray-900">
                        {siswaDipilih.nama}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Kelas</p>
                      <p className="mt-1 text-sm font-semibold text-gray-900">
                        {siswaDipilih.kelas}
                      </p>
                    </div>

                    <div className="col-span-2">
                      <p className="text-xs text-gray-500">Judul Tugas</p>
                      <p className="mt-1 text-sm font-semibold text-gray-900">
                        {siswaDipilih.tugas || "-"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* FILE SISWA */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    File Pengumpulan Siswa
                  </label>

                  {siswaDipilih.file ? (
                    <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100">
                        <svg
                          className="h-5 w-5 text-blue-600"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V7z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M14 2v6h6M8 13h8M8 17h8"
                          />
                        </svg>
                      </div>
                      <span className="break-all text-sm text-gray-700">
                        {siswaDipilih.file.name || siswaDipilih.file}
                      </span>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-5 text-center">
                      <svg
                        className="mx-auto h-7 w-7 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V7z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M14 2v6h6M8 13h8M8 17h8"
                        />
                      </svg>
                      <p className="mt-2 text-sm text-gray-500">
                        Tidak ada file yang dikumpulkan.
                      </p>
                    </div>
                  )}
                </div>

                {/* DESKRIPSI SISWA */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Deskripsi dari Siswa
                  </label>

                  <div className="min-h-[90px] rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm leading-6 text-gray-600">
                    {siswaDipilih.deskripsi || "Tidak ada deskripsi."}
                  </div>
                </div>

                {/* NILAI */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Nilai <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="number"
                    name="nilai"
                    min="0"
                    max="100"
                    step="any"
                    value={form.nilai}
                    onChange={handleChange}
                    placeholder="Masukkan nilai, contoh: 85.5"
                    className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 ${
                      error.nilai
                        ? "border-red-500 focus:ring-red-100"
                        : "border-gray-300 focus:border-blue-500 focus:ring-blue-100"
                    }`}
                  />

                  {error.nilai && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {error.nilai}
                    </p>
                  )}

                  <p className="mt-1.5 text-xs text-gray-400">
                    Masukkan nilai dari 0 sampai 100. Angka pecahan diperbolehkan.
                  </p>
                </div>

                {/* UMPAN BALIK */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Umpan Balik <span className="text-red-500">*</span>
                  </label>

                  <textarea
                    name="umpanBalik"
                    rows="4"
                    value={form.umpanBalik}
                    onChange={handleChange}
                    placeholder="Tuliskan komentar atau saran untuk siswa..."
                    className={`w-full resize-y rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 ${
                      error.umpanBalik
                        ? "border-red-500 focus:ring-red-100"
                        : "border-gray-300 focus:border-blue-500 focus:ring-blue-100"
                    }`}
                  />

                  {error.umpanBalik && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {error.umpanBalik}
                    </p>
                  )}
                </div>

                {/* BUTTON */}
                <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={batalPenilaian}
                    disabled={loading}
                    className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {loading && (
                      <svg
                        className="h-4 w-4 animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                        />
                      </svg>
                    )}
                    {loading ? "Mengirim..." : "Kirim Penilaian"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>

        {/* DAFTAR SISWA SUDAH DINILAI */}
        <section className="mt-7 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-4">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Siswa Sudah Dinilai
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Daftar hasil penilaian tugas siswa.
                </p>
              </div>

              <span className="w-fit rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                {daftarPenilaian.length} Penilaian
              </span>
            </div>
          </div>

          {daftarPenilaian.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                <svg
                  className="h-6 w-6 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4m5-3v10a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h3l2-2h2l2 2h3a2 2 0 012 2z"
                  />
                </svg>
              </div>

              <h3 className="font-medium text-gray-800">
                Data Penilaian Kosong
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Siswa yang sudah dinilai akan ditampilkan di sini.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
              {daftarPenilaian.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-gray-200 p-4 transition hover:border-blue-200 hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-gray-900">
                        {item.nama}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        {item.kelas}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-lg bg-green-50 px-3 py-1.5 text-sm font-bold text-green-700">
                      {item.nilai}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-gray-100 pt-3">
                    <div>
                      <p className="text-xs text-gray-400">Judul Tugas</p>
                      <p className="mt-1 text-sm text-gray-700">
                        {item.tugas || "-"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">Tanggal Dinilai</p>
                      <p className="mt-1 text-xs text-gray-600">
                        {formatTanggal(item.tanggalDinilai)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-3">
                    <button
                      type="button"
                      onClick={() => bukaDetail(item)}
                      className="rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50"
                    >
                      Detail
                    </button>

                    <button
                      type="button"
                      onClick={() => bukaEdit(item)}
                      className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setHapusId(item.id)}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* MODAL DETAIL PENILAIAN */}
      {detailPenilaian && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/50 p-4">
          <div className="my-auto w-full max-w-xl rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Detail Penilaian
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Informasi lengkap hasil penilaian siswa.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setDetailPenilaian(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    Nama Siswa
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {detailPenilaian.nama || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    Kelas
                  </p>
                  <p className="mt-1 text-sm text-gray-700">
                    {detailPenilaian.kelas || "-"}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  Judul Tugas
                </p>
                <p className="mt-1 text-sm text-gray-700">
                  {detailPenilaian.tugas || "-"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  File Pengumpulan
                </p>
                <p className="mt-1 break-all text-sm text-gray-700">
                  {detailPenilaian.file?.name ||
                    detailPenilaian.file ||
                    "-"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  Deskripsi Siswa
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                  {detailPenilaian.deskripsi || "-"}
                </p>
              </div>

              <div className="rounded-lg bg-green-50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-green-700">
                  Nilai
                </p>
                <p className="mt-1 text-2xl font-bold text-green-700">
                  {detailPenilaian.nilai ?? "-"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  Umpan Balik Guru
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                  {detailPenilaian.umpanBalik || "-"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  Tanggal Dinilai
                </p>
                <p className="mt-1 text-sm text-gray-700">
                  {formatTanggal(detailPenilaian.tanggalDinilai)}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-4">
              <button
                type="button"
                onClick={() => setDetailPenilaian(null)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Tutup
              </button>

              <button
                type="button"
                onClick={() => bukaEdit(detailPenilaian)}
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
              >
                Edit Penilaian
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDIT NILAI */}
      {editPenilaian && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Edit Penilaian
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Ubah nilai dan umpan balik siswa.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditPenilaian(null)}
                disabled={loadingEdit}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <form onSubmit={handleUbah} className="space-y-5 p-5">
              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-xs text-gray-500">Nama Siswa</p>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {editPenilaian.nama}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {editPenilaian.tugas}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Nilai <span className="text-red-500">*</span>
                </label>

                <input
                  type="number"
                  name="nilai"
                  min="0"
                  max="100"
                  step="any"
                  value={formEdit.nilai}
                  onChange={handleEditChange}
                  placeholder="Masukkan nilai"
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:ring-2 ${
                    errorEdit.nilai
                      ? "border-red-500 focus:ring-red-100"
                      : "border-gray-300 focus:border-blue-500 focus:ring-blue-100"
                  }`}
                />

                {errorEdit.nilai && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errorEdit.nilai}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Umpan Balik <span className="text-red-500">*</span>
                </label>

                <textarea
                  name="umpanBalik"
                  rows="4"
                  value={formEdit.umpanBalik}
                  onChange={handleEditChange}
                  placeholder="Masukkan umpan balik..."
                  className={`w-full resize-y rounded-lg border px-3 py-2.5 text-sm outline-none focus:ring-2 ${
                    errorEdit.umpanBalik
                      ? "border-red-500 focus:ring-red-100"
                      : "border-gray-300 focus:border-blue-500 focus:ring-blue-100"
                  }`}
                />

                {errorEdit.umpanBalik && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errorEdit.umpanBalik}
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setEditPenilaian(null)}
                  disabled={loadingEdit}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={loadingEdit}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loadingEdit && (
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      />
                    </svg>
                  )}

                  {loadingEdit ? "Mengubah..." : "Ubah Penilaian"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS */}
      {hapusId !== null && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <svg
                className="h-6 w-6 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>

            <h3 className="text-center text-lg font-semibold text-gray-900">
              Hapus Penilaian?
            </h3>

            <p className="mt-2 text-center text-sm leading-5 text-gray-500">
              Apakah kamu yakin ingin menghapus data penilaian ini? Data yang
              dihapus tidak dapat dikembalikan.
            </p>

            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setHapusId(null)}
                className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Tidak
              </button>

              <button
                type="button"
                onClick={handleHapus}
                className="rounded-lg bg-red-600 px-5 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PenilaianGuru;
