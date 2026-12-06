import { useState } from "react";

import {
  useAmbilPenilaianTugas,
  useSimpanPenilaian,
} from "../../../costomHook/PenilaianTugasGuru";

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

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Terjadi kesalahan. Silakan coba kembali."
  );
};

// ==========================================
// KOMPONEN MODAL PENILAIAN TUGAS
// ==========================================

function ModalPenilaianTugas({ tugas, id_kelas, onClose }) {
  // ----------------------------------------
  // STATE FORM NILAI
  // ----------------------------------------

  const [muridDipilih, setMuridDipilih] = useState(null);
  const [nilai, setNilai] = useState("");
  const [umpanBalik, setUmpanBalik] = useState("");
  const [pesanError, setPesanError] = useState("");

  // ----------------------------------------
  // REACT QUERY
  // ----------------------------------------

  const {
    data: responsePenilaian,
    isLoading,
    isError,
    error,
    refetch,
  } = useAmbilPenilaianTugas(tugas?.id_tugas, id_kelas);

  const simpanNilaiMutation = useSimpanPenilaian(tugas?.id_tugas, id_kelas);

  const sudahDinilai = responsePenilaian?.sudah_dinilai || [];
  const sudahMengumpulkan = responsePenilaian?.sudah_mengumpulkan || [];
  const belumMengumpulkan = responsePenilaian?.belum_mengumpulkan || [];
  const ringkasan = responsePenilaian?.ringkasan || {};

  // ----------------------------------------
  // BUKA FORM NILAI MURID
  // ----------------------------------------

  const bukaFormNilai = (murid) => {
    setMuridDipilih(murid);
    setNilai(
      murid.pengumpulan?.penilaian?.nilai !== undefined
        ? String(murid.pengumpulan.penilaian.nilai)
        : ""
    );
    setUmpanBalik(murid.pengumpulan?.penilaian?.umpan_balik || "");
    setPesanError("");
  };

  const tutupFormNilai = () => {
    setMuridDipilih(null);
    setNilai("");
    setUmpanBalik("");
    setPesanError("");
  };

  // ----------------------------------------
  // SUBMIT NILAI
  // ----------------------------------------

  const handleSimpanNilai = async (e) => {
    e.preventDefault();

    if (simpanNilaiMutation.isPending) return;

    const angka = Number(nilai);

    if (nilai === "" || Number.isNaN(angka) || angka < 0 || angka > 100) {
      setPesanError("Masukkan nilai antara 0 hingga 100.");
      return;
    }

    setPesanError("");

    try {
      await simpanNilaiMutation.mutateAsync({
        id_pengumpulan: muridDipilih.pengumpulan.id_pengumpulan,
        data: {
          nilai: angka,
          umpan_balik: umpanBalik.trim(),
        },
      });

      tutupFormNilai();
    } catch (err) {
      setPesanError(getErrorMessage(err));
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="my-auto w-full max-w-4xl rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}

        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Penilaian Tugas: {tugas?.judul}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Menampilkan murid yang terdaftar di kelas ini.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            X
          </button>
        </div>

        {/* BODY */}

        <div className="max-h-[75vh] space-y-6 overflow-y-auto p-5">
          {/* RINGKASAN */}

          {!isLoading && !isError && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                <p className="text-xs text-gray-500">Total Murid</p>
                <p className="mt-1 text-lg font-bold text-gray-900">
                  {ringkasan.total_murid || 0}
                </p>
              </div>

              <div className="rounded-lg border border-green-200 bg-green-50 p-3">
                <p className="text-xs text-green-700">Sudah Dinilai</p>
                <p className="mt-1 text-lg font-bold text-green-800">
                  {ringkasan.sudah_dinilai || 0}
                </p>
              </div>

              <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                <p className="text-xs text-blue-700">Sudah Mengumpulkan</p>
                <p className="mt-1 text-lg font-bold text-blue-800">
                  {ringkasan.sudah_mengumpulkan || 0}
                </p>
              </div>

              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                <p className="text-xs text-amber-700">Belum Mengumpulkan</p>
                <p className="mt-1 text-lg font-bold text-amber-800">
                  {ringkasan.belum_mengumpulkan || 0}
                </p>
              </div>
            </div>
          )}

          {/* ================================= */}
          {/* FORM PENILAIAN MURID TERPILIH */}
          {/* ================================= */}

          {muridDipilih && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-5">
              <div className="mb-4 flex items-center justify-between border-b border-blue-100 pb-3">
                <div>
                  <span className="rounded-md bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-800">
                    {tugas?.judul}
                  </span>
                  <h3 className="mt-2 text-base font-semibold text-gray-900">
                    {muridDipilih.nama}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Dikumpulkan pada:{" "}
                    {formatTanggal(muridDipilih.pengumpulan?.dikumpulkan_pada)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={tutupFormNilai}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
                >
                  Tutup Form
                </button>
              </div>

              {/* DESKRIPSI / JAWABAN MURID */}

              <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase text-gray-400">
                  Deskripsi / Jawaban Murid
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">
                  {muridDipilih.pengumpulan?.jawaban_teks ||
                    "Murid tidak menyertakan deskripsi teks."}
                </p>

                {/* FILE YANG DIKIRIM MURID */}

                <div className="mt-4 border-t border-gray-100 pt-3">
                  <p className="text-xs font-semibold uppercase text-gray-400">
                    File Kiriman Murid
                  </p>

                  {muridDipilih.pengumpulan?.alamat_file ? (
                    <a
                      href={muridDipilih.pengumpulan.alamat_file}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100"
                    >
                      Lihat / Unduh Berkas Murid
                    </a>
                  ) : (
                    <p className="mt-1 text-xs text-gray-500">
                      Tidak ada file yang dilampirkan.
                    </p>
                  )}
                </div>
              </div>

              {/* INPUT NILAI & UMPAN BALIK GURU */}

              <form onSubmit={handleSimpanNilai} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Nilai (0 - 100) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={nilai}
                    onChange={(e) => setNilai(e.target.value)}
                    disabled={simpanNilaiMutation.isPending}
                    placeholder="Contoh: 85"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Umpan Balik Guru
                  </label>
                  <textarea
                    rows={3}
                    value={umpanBalik}
                    onChange={(e) => setUmpanBalik(e.target.value)}
                    disabled={simpanNilaiMutation.isPending}
                    placeholder="Tuliskan catatan atau umpan balik untuk murid..."
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                {pesanError && (
                  <p className="text-xs text-red-600">{pesanError}</p>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={tutupFormNilai}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={simpanNilaiMutation.isPending}
                    className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
                  >
                    {simpanNilaiMutation.isPending
                      ? "Menyimpan..."
                      : "Simpan Nilai"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* LOADING & ERROR */}

          {isLoading ? (
            <div className="py-10 text-center text-sm text-gray-500">
              Memuat data murid di kelas...
            </div>
          ) : isError ? (
            <div className="py-10 text-center">
              <p className="text-sm text-red-600">{getErrorMessage(error)}</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-sm text-white"
              >
                Coba Lagi
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* ================================= */}
              {/* 1. BAGIAN ATAS: SUDAH DINILAI */}
              {/* ================================= */}

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-green-800">
                  <span className="h-2.5 w-2.5 rounded-full bg-green-600" />
                  Sudah Dinilai ({sudahDinilai.length})
                </h3>

                {sudahDinilai.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-gray-200 p-4 text-xs text-gray-500">
                    Belum ada murid yang dinilai.
                  </p>
                ) : (
                  <div className="divide-y divide-gray-100 rounded-lg border border-green-200 bg-white">
                    {sudahDinilai.map((murid) => (
                      <div
                        key={murid.id_siswa}
                        className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="font-medium text-gray-900">
                            {murid.nama}
                          </p>
                          <p className="text-xs text-gray-500">
                            Dikumpulkan:{" "}
                            {formatTanggal(murid.pengumpulan?.dikumpulkan_pada)}
                          </p>
                          {murid.pengumpulan?.penilaian?.umpan_balik && (
                            <p className="mt-1 text-xs text-gray-600">
                              Umpan balik:{" "}
                              {murid.pengumpulan.penilaian.umpan_balik}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="rounded-lg bg-green-100 px-3 py-1.5 text-sm font-bold text-green-800">
                            Nilai: {murid.pengumpulan?.penilaian?.nilai}
                          </span>

                          <button
                            type="button"
                            onClick={() => bukaFormNilai(murid)}
                            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                          >
                            Edit Nilai
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ================================= */}
              {/* 2. BAGIAN TENGAH: SUDAH MENGUMPULKAN */}
              {/* ================================= */}

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-800">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                  Sudah Mengumpulkan - Perlu Dinilai ({sudahMengumpulkan.length}
                  )
                </h3>

                {sudahMengumpulkan.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-gray-200 p-4 text-xs text-gray-500">
                    Tidak ada pengumpulan baru yang menunggu penilaian.
                  </p>
                ) : (
                  <div className="divide-y divide-gray-100 rounded-lg border border-blue-200 bg-white">
                    {sudahMengumpulkan.map((murid) => (
                      <div
                        key={murid.id_siswa}
                        className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="font-medium text-gray-900">
                            {murid.nama}
                          </p>
                          <p className="text-xs text-gray-500">
                            Dikumpulkan:{" "}
                            {formatTanggal(murid.pengumpulan?.dikumpulkan_pada)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => bukaFormNilai(murid)}
                          className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                        >
                          Nilai
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ================================= */}
              {/* 3. BAGIAN BAWAH: BELUM MENGUMPULKAN */}
              {/* ================================= */}

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-amber-800">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  Belum Mengumpulkan ({belumMengumpulkan.length})
                </h3>

                {belumMengumpulkan.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-gray-200 p-4 text-xs text-gray-500">
                    Semua murid di kelas ini sudah mengumpulkan tugas.
                  </p>
                ) : (
                  <div className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-gray-50">
                    {belumMengumpulkan.map((murid) => (
                      <div
                        key={murid.id_siswa}
                        className="flex items-center justify-between p-4"
                      >
                        <div>
                          <p className="font-medium text-gray-700">
                            {murid.nama}
                          </p>
                          <p className="text-xs text-gray-400">{murid.email}</p>
                        </div>

                        <span className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
                          Belum Mengumpulkan
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}

        <div className="flex justify-end border-t border-gray-100 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

export default ModalPenilaianTugas;
