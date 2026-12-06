import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  useSemuaTugasMurid,
  useTugasKelasMurid,
} from "../../costomHook/CostomhookMurid/KelasMuridTugas";
import { uploadFileCloudinary } from "../../config/Cloudinary.Config";
import ResourceLink from "../../components/ResourceLink";
import { FiX, FiArrowLeft, FiExternalLink } from "react-icons/fi";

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

const parseDaftarLampiran = (alamatFile) => {
  if (!alamatFile || typeof alamatFile !== "string") return [];
  return alamatFile
    .split("|")
    .map((url) => url.trim())
    .filter(Boolean);
};

function SemuaTugasMurid() {
  const navigate = useNavigate();

  // Filter tab status pengerjaan
  const [filterStatus, setFilterStatus] = useState("SEMUA"); // SEMUA | BELUM | SUDAH

  // State Modal
  const [tugasDetail, setTugasDetail] = useState(null);
  const [tugasKerjakan, setTugasKerjakan] = useState(null);
  const [jawabanTeks, setJawabanTeks] = useState("");
  const [lampiranBaru, setLampiranBaru] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanErrorForm, setPesanErrorForm] = useState("");

  const {
    semuaTugas,
    tugasBelumDikerjakan,
    tugasSudahDikerjakan,
    isLoading,
    isError,
    error,
    refetch,
  } = useSemuaTugasMurid();

  // Gunakan mutasi pengumpulan dari hook tugas murid
  const {
    kumpulkanTugas,
    isSubmitting,
    hapusPengumpulan,
    isDeletingSubmission,
  } = useTugasKelasMurid(null);

  const sedangMemproses = isUploading || isSubmitting;

  // Tentukan daftar tugas sesuai tab filter aktif
  const daftarTugasTampil =
    filterStatus === "BELUM"
      ? tugasBelumDikerjakan
      : filterStatus === "SUDAH"
        ? tugasSudahDikerjakan
        : semuaTugas;

  const bukaModalKerjakan = (tugas) => {
    setTugasKerjakan(tugas);
    setJawabanTeks("");
    setLampiranBaru([]);
    setPesanErrorForm("");
  };

  const tutupModalKerjakan = () => {
    if (sedangMemproses) return;
    setTugasKerjakan(null);
    setJawabanTeks("");
    setLampiranBaru([]);
    setPesanErrorForm("");
  };

  const handlePilihLampiran = (e) => {
    const files = Array.from(e.target.files || []);
    if (lampiranBaru.length + files.length > 3) {
      setPesanErrorForm("Maksimal 3 file lampiran jawaban.");
      e.target.value = "";
      return;
    }

    const formatDiizinkan = ["pdf", "jpg", "jpeg", "png", "doc", "docx"];
    const fileValid = [];

    for (const file of files) {
      const ekstensi = file.name.split(".").pop().toLowerCase();
      if (!formatDiizinkan.includes(ekstensi)) {
        setPesanErrorForm(`${file.name}: format file tidak diizinkan.`);
        e.target.value = "";
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setPesanErrorForm(`${file.name}: ukuran maksimal 10 MB.`);
        e.target.value = "";
        return;
      }
      fileValid.push(file);
    }

    setLampiranBaru((prev) => [...prev, ...fileValid]);
    setPesanErrorForm("");
    e.target.value = "";
  };

  const handleKumpulkanTugas = async (e) => {
    e.preventDefault();
    if (!tugasKerjakan || sedangMemproses) return;

    const teksBersih = jawabanTeks.trim();
    if (!teksBersih && lampiranBaru.length === 0) {
      setPesanErrorForm(
        "Silakan isi jawaban teks atau unggah minimal 1 file lampiran."
      );
      return;
    }

    setPesanErrorForm("");
    setPesanSukses("");

    try {
      let alamatFileGabungan = "";

      if (lampiranBaru.length > 0) {
        setIsUploading(true);
        const daftarUrl = [];

        for (const file of lampiranBaru) {
          const hasil = await uploadFileCloudinary(file);
          const metadata = hasil?.data || hasil;
          const urlFile =
            metadata?.secure_url || metadata?.url || metadata?.alamat_file;

          if (!urlFile) {
            throw new Error(`Gagal mengunggah file ${file.name}.`);
          }
          daftarUrl.push(urlFile);
        }

        alamatFileGabungan = daftarUrl.join(" | ");
        setIsUploading(false);
      }

      const response = await kumpulkanTugas({
        id_tugas: tugasKerjakan.id_tugas,
        data: {
          jawaban_teks: teksBersih || null,
          alamat_file: alamatFileGabungan || null,
        },
      });

      setPesanSukses(response?.message || "Tugas berhasil dikumpulkan!");
      setTugasKerjakan(null);
      setJawabanTeks("");
      setLampiranBaru([]);
    } catch (err) {
      setIsUploading(false);
      setPesanErrorForm(getErrorMessage(err));
    }
  };

  const handleHapusPengumpulan = async (tugas) => {
    if (isDeletingSubmission) return;

    const konfirmasi = window.confirm(
      `Hapus pengumpulan untuk tugas "${tugas.judul}"?`
    );
    if (!konfirmasi) return;

    setPesanSukses("");

    try {
      const response = await hapusPengumpulan(tugas.id_tugas);
      setPesanSukses(
        response?.message || "Pengumpulan tugas berhasil dihapus."
      );
      if (tugasDetail?.id_tugas === tugas.id_tugas) {
        setTugasDetail(null);
      }
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Semua Tugas</h1>
            <p className="mt-1 text-sm text-gray-500">
              Seluruh tugas dari kelas yang diikuti beserta status pengerjaan.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            className="w-fit rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
          >
            Muat Ulang
          </button>
        </div>

        {/* FILTER STATUS */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilterStatus("SEMUA")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              filterStatus === "SEMUA"
                ? "bg-blue-700 text-white"
                : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            Semua ({semuaTugas.length})
          </button>

          <button
            type="button"
            onClick={() => setFilterStatus("BELUM")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              filterStatus === "BELUM"
                ? "bg-amber-600 text-white"
                : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            Belum Dikerjakan ({tugasBelumDikerjakan.length})
          </button>

          <button
            type="button"
            onClick={() => setFilterStatus("SUDAH")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              filterStatus === "SUDAH"
                ? "bg-emerald-600 text-white"
                : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            Sudah Dikerjakan ({tugasSudahDikerjakan.length})
          </button>
        </div>

        {/* NOTIFIKASI SUKSES */}
        {pesanSukses && (
          <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            <span>{pesanSukses}</span>
            <button
              type="button"
              onClick={() => setPesanSukses("")}
              className="font-semibold hover:underline"
            >
              Tutup
            </button>
          </div>
        )}

        {/* DAFTAR TUGAS */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          {isLoading ? (
            <div className="py-14 text-center text-sm text-gray-500">
              Memuat seluruh tugas...
            </div>
          ) : isError ? (
            <div className="px-5 py-14 text-center">
              <p className="text-sm text-red-600">{getErrorMessage(error)}</p>
              <button
                onClick={() => refetch()}
                className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm text-white"
              >
                Coba Lagi
              </button>
            </div>
          ) : daftarTugasTampil.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <h3 className="font-semibold text-gray-800">Tidak Ada Tugas</h3>
              <p className="mt-1 text-sm text-gray-500">
                Belum ada tugas pada kategori ini.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {daftarTugasTampil.map((tugas) => {
                const sudahDikerjakan = Boolean(tugas.sudah_dikerjakan);
                const sudahDinilai = Boolean(tugas.pengumpulan?.penilaian);

                return (
                  <div key={tugas.id_tugas} className="px-5 py-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-gray-900">
                            {tugas.judul}
                          </h3>

                          {(tugas.daftar_kelas || []).map((namaKelas, idx) => (
                            <span
                              key={idx}
                              className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700"
                            >
                              {namaKelas}
                            </span>
                          ))}

                          <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs text-blue-700">
                            {tugas.jenis_tugas}
                          </span>

                          {sudahDikerjakan ? (
                            <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                              {sudahDinilai
                                ? `Sudah Dinilai (${tugas.pengumpulan.penilaian.nilai})`
                                : "Sudah Dikerjakan"}
                            </span>
                          ) : (
                            <span className="rounded-md bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                              Belum Dikerjakan
                            </span>
                          )}
                        </div>

                        <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                          {tugas.deskripsi || "Tidak ada deskripsi tugas."}
                        </p>

                        <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-gray-500 sm:grid-cols-3">
                          <p>
                            <span className="font-medium text-gray-700">
                              Pengajar:
                            </span>{" "}
                            {tugas.nama_guru}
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
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setTugasDetail(tugas)}
                          className="rounded-lg border border-gray-300 px-3.5 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
                        >
                          Detail
                        </button>

                        {!sudahDikerjakan ? (
                          <button
                            type="button"
                            onClick={() => bukaModalKerjakan(tugas)}
                            className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                          >
                            Kerjakan Tugas
                          </button>
                        ) : (
                          !sudahDinilai && (
                            <button
                              type="button"
                              onClick={() => handleHapusPengumpulan(tugas)}
                              disabled={isDeletingSubmission}
                              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-600 hover:bg-red-100 disabled:opacity-50"
                            >
                              Hapus Pengumpulan
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* MODAL KERJAKAN TUGAS */}
      {tugasKerjakan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/50 p-4"
          onClick={tutupModalKerjakan}
        >
          <div
            className="my-auto w-full max-w-xl rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Kerjakan Tugas
                </h3>
                <p className="mt-0.5 text-xs text-gray-500">
                  {tugasKerjakan.judul}
                </p>
              </div>
              <button
                type="button"
                onClick={tutupModalKerjakan}
                disabled={sedangMemproses}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                âœ•
              </button>
            </div>

            <form onSubmit={handleKumpulkanTugas} className="space-y-5 p-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Jawaban Teks
                </label>
                <textarea
                  rows={5}
                  value={jawabanTeks}
                  onChange={(e) => {
                    setJawabanTeks(e.target.value);
                    setPesanErrorForm("");
                  }}
                  disabled={sedangMemproses}
                  placeholder="Tuliskan jawaban tugas Anda di sini..."
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Lampiran File
                </label>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  onChange={handlePilihLampiran}
                  disabled={sedangMemproses}
                  className="block w-full cursor-pointer rounded-lg border border-gray-300 bg-gray-50 text-sm file:mr-4 file:border-0 file:bg-blue-50 file:px-4 file:py-2.5 file:font-medium file:text-blue-700"
                />
                {lampiranBaru.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {lampiranBaru.map((file, idx) => (
                      <div
                        key={`${file.name}-${idx}`}
                        className="flex items-center justify-between rounded-lg border border-gray-200 p-2.5 text-sm"
                      >
                        <span className="truncate font-medium text-gray-700">
                          {file.name}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setLampiranBaru((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          disabled={sedangMemproses}
                          className="ml-3 text-xs font-medium text-red-600 hover:underline"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {pesanErrorForm && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {pesanErrorForm}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={tutupModalKerjakan}
                  disabled={sedangMemproses}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={sedangMemproses}
                  className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  {isUploading
                    ? "Mengunggah File..."
                    : isSubmitting
                      ? "Mengirim..."
                      : "Kumpulkan Tugas"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DETAIL TUGAS */}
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
                  Kelas: {(tugasDetail.daftar_kelas || []).join(", ") || "-"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTugasDetail(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                X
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

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-gray-400">
                    JENIS TUGAS
                  </p>
                  <p className="mt-1 text-sm text-gray-700">
                    {tugasDetail.jenis_tugas}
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

              {tugasDetail.link_kuis?.url_kuis && (
                <div>
                  <p className="text-xs font-medium text-gray-400">
                    LINK TUGAS / KUIS
                  </p>
                  <ResourceLink
                    href={tugasDetail.link_kuis.url_kuis}
                    label="Buka tautan tugas atau kuis"
                    className="mt-2"
                  />
                </div>
              )}

              <div>
                <p className="text-xs font-medium text-gray-400">
                  LAMPIRAN SOAL
                </p>
                {tugasDetail.file_tugas?.length > 0 ? (
                  <div className="mt-2 space-y-2">
                    {tugasDetail.file_tugas.map((file) => (
                      <ResourceLink
                        key={file.id_file}
                        href={file.alamat_file}
                        name={file.nama_file}
                        className="w-full justify-between"
                      />
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-gray-500">
                    Tidak ada lampiran soal.
                  </p>
                )}
              </div>

              {tugasDetail.pengumpulan && (
                <div className="space-y-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase text-blue-800">
                      Jawaban Anda ({tugasDetail.pengumpulan.status})
                    </p>
                    <span className="text-xs text-gray-500">
                      {formatTanggal(tugasDetail.pengumpulan.dikumpulkan_pada)}
                    </span>
                  </div>

                  {tugasDetail.pengumpulan.jawaban_teks && (
                    <p className="whitespace-pre-wrap rounded-lg bg-white p-3 text-sm text-gray-800">
                      {tugasDetail.pengumpulan.jawaban_teks}
                    </p>
                  )}

                  {parseDaftarLampiran(tugasDetail.pengumpulan.alamat_file)
                    .length > 0 && (
                    <div className="space-y-1.5">
                      {parseDaftarLampiran(
                        tugasDetail.pengumpulan.alamat_file
                      ).map((url, idx) => (
                        <ResourceLink
                          key={idx}
                          href={url}
                          name={`Lampiran jawaban ${idx + 1}`}
                          className="w-full justify-between"
                        />
                      ))}
                    </div>
                  )}

                  {tugasDetail.pengumpulan.penilaian && (
                    <div className="border-t border-blue-200 pt-3">
                      <p className="text-sm font-bold text-emerald-700">
                        Nilai: {tugasDetail.pengumpulan.penilaian.nilai}
                      </p>
                      {tugasDetail.pengumpulan.penilaian.umpan_balik && (
                        <p className="mt-1 text-xs text-gray-700">
                          Umpan balik guru:{" "}
                          {tugasDetail.pengumpulan.penilaian.umpan_balik}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-between border-t border-gray-100 px-5 py-4">
              {!tugasDetail.sudah_dikerjakan ? (
                <button
                  type="button"
                  onClick={() => {
                    const target = tugasDetail;
                    setTugasDetail(null);
                    bukaModalKerjakan(target);
                  }}
                  className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
                >
                  Kerjakan Tugas
                </button>
              ) : (
                <div />
              )}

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

export default SemuaTugasMurid;
