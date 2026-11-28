
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import usePenilaianTugas from "../../../costomHook/usePenilaianTugas";

import LoadingData from "../../../components/kelas/LoadingData";
import EmptyData from "../../../components/kelas/EmptyData";
import ErrorData from "../../../components/kelas/ErrorData";

const PenilaianTugas = () => {
  const { id_kelas, id_tugas } = useParams();
  const navigate = useNavigate();

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    simpanPenilaian,
    isSavingGrade,
    kirimPesan,
    isSendingMessage,
  } = usePenilaianTugas(id_tugas);

  const [selected, setSelected] = useState(null);
  const [nilai, setNilai] = useState("");
  const [umpanBalik, setUmpanBalik] = useState("");
  const [pesan, setPesan] = useState("");
  const [formError, setFormError] = useState("");

  const kelompok = useMemo(() => {
    const sudahDinilai = [];
    const belumDinilai = [];
    const belumMengumpulkan = [];

    data.forEach((item) => {
      if (!item.pengumpulan) {
        belumMengumpulkan.push(item);
      } else if (item.pengumpulan.penilaian) {
        sudahDinilai.push(item);
      } else {
        belumDinilai.push(item);
      }
    });

    return { sudahDinilai, belumDinilai, belumMengumpulkan };
  }, [data]);

  const bukaPenilaian = (item) => {
    setSelected(item);
    setNilai(item.pengumpulan?.penilaian?.nilai ?? "");
    setUmpanBalik(item.pengumpulan?.penilaian?.umpan_balik ?? "");
    setFormError("");
  };

  const handleNilai = async (e) => {
    e.preventDefault();
    setFormError("");

    const angka = Number(nilai);
    if (nilai === "" || !Number.isFinite(angka) || angka < 0 || angka > 100) {
      setFormError("Nilai harus berupa angka antara 0 sampai 100.");
      return;
    }

    try {
      await simpanPenilaian({
        id_pengumpulan: selected.pengumpulan.id_pengumpulan,
        data: {
          nilai: angka,
          umpan_balik: umpanBalik.trim(),
        },
      });
      setSelected(null);
    } catch (err) {
      setFormError(
        err?.response?.data?.message || "Gagal menyimpan penilaian."
      );
    }
  };

  const handlePesan = async (e) => {
    e.preventDefault();
    if (!pesan.trim()) return;

    try {
      await kirimPesan({
        id_pengumpulan: selected.pengumpulan.id_pengumpulan,
        data: { pesan: pesan.trim() },
      });
      setPesan("");
    } catch (err) {
      setFormError(
        err?.response?.data?.message || "Gagal mengirim pesan."
      );
    }
  };

  const renderKelompok = (judul, daftar, tipe) => (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">{judul}</h3>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
          {daftar.length} Murid
        </span>
      </div>

      {daftar.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
          Tidak ada murid pada kategori ini.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          {daftar.map((item) => (
            <div key={item.id_siswa} className="flex flex-col justify-between gap-3 border-b border-gray-100 p-4 last:border-0 sm:flex-row sm:items-center">
              <div>
                <p className="font-medium text-gray-900">{item.nama}</p>
                <p className="mt-1 text-xs text-gray-500">{item.email}</p>

                {item.pengumpulan?.dikumpulkan_pada && (
                  <p className="mt-1 text-xs text-gray-500">
                    Dikumpulkan: {new Date(item.pengumpulan.dikumpulkan_pada).toLocaleString("id-ID")}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {tipe === "dinilai" && (
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
                    Nilai: {item.pengumpulan.penilaian.nilai}
                  </span>
                )}

                {tipe === "belum" && (
                  <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-800">
                    Menunggu Penilaian
                  </span>
                )}

                {tipe === "kosong" && (
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                    Belum Mengumpulkan
                  </span>
                )}

                {tipe !== "kosong" && (
                  <button
                    onClick={() => bukaPenilaian(item)}
                    className="rounded-lg bg-blue-700 px-3 py-2 text-sm font-medium text-white hover:bg-blue-800"
                  >
                    {tipe === "dinilai" ? "Lihat Nilai" : "Nilai"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  if (isLoading) return <LoadingData />;
  if (isError) return <ErrorData error={error} onRetry={refetch} />;

  return (
    <section className="space-y-6">
      <button
        onClick={() => navigate(`/guru/kelas/${id_kelas}/tugas`)}
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-700"
      >
        <span className="text-xl">←</span>
        Kembali ke Tugas
      </button>

      <div>
        <h2 className="text-xl font-bold text-gray-900">Penilaian Tugas</h2>
        <p className="mt-1 text-sm text-gray-500">
          Periksa pengumpulan dan berikan penilaian kepada murid.
        </p>
      </div>

      {data.length === 0 ? (
        <EmptyData
          title="Belum ada murid yang ditugaskan"
          description="Daftar murid yang menjadi sasaran tugas akan muncul di sini."
        />
      ) : (
        <>
          {renderKelompok("Sudah Dinilai", kelompok.sudahDinilai, "dinilai")}
          {renderKelompok("Sudah Mengumpulkan", kelompok.belumDinilai, "belum")}
          {renderKelompok("Belum Mengumpulkan", kelompok.belumMengumpulkan, "kosong")}
        </>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 p-4">
          <div className="mx-auto my-8 w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Detail Pengumpulan
                </h3>
                <p className="mt-1 text-sm text-gray-500">{selected.nama}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-gray-500 hover:text-gray-800">
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase text-gray-500">Jawaban Murid</p>
                <p className="mt-1 whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                  {selected.pengumpulan.jawaban_teks || "Tidak ada jawaban teks."}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-gray-500">File Pengumpulan</p>
                {selected.pengumpulan.alamat_file ? (
                  <a
                    href={selected.pengumpulan.alamat_file}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block text-sm font-medium text-blue-700 hover:underline"
                  >
                    Buka file yang dikirim murid
                  </a>
                ) : (
                  <p className="mt-1 text-sm text-gray-500">Tidak ada file.</p>
                )}
              </div>

              <div className="border-t border-gray-100 pt-4">
                <h4 className="font-semibold text-gray-900">Penilaian Guru</h4>

                {formError && (
                  <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {formError}
                  </p>
                )}

                <form onSubmit={handleNilai} className="mt-3 space-y-3">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Nilai (0–100)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={nilai}
                      onChange={(e) => setNilai(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Umpan Balik
                    </label>
                    <textarea
                      rows="3"
                      value={umpanBalik}
                      onChange={(e) => setUmpanBalik(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm"
                      placeholder="Tulis masukan untuk murid..."
                    />
                  </div>

                  <button
                    disabled={isSavingGrade}
                    className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
                  >
                    {isSavingGrade ? "Menyimpan..." : "Simpan Penilaian"}
                  </button>
                </form>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <h4 className="font-semibold text-gray-900">Pesan Murid</h4>
                <p className="mt-1 text-sm text-gray-500">
                  Fitur pesan memerlukan endpoint dan tabel pesan pada backend.
                </p>


<div className="mb-3 max-h-64 space-y-3 overflow-y-auto rounded-lg bg-gray-50 p-3">
  {(selected.pengumpulan.pesan || []).length === 0 ? (
    <p className="text-center text-sm text-gray-500">
      Belum ada pesan.
    </p>
  ) : (
    selected.pengumpulan.pesan.map((item) => (
      <div
        key={item.id_pesan}
        className="rounded-lg border border-gray-200 bg-white p-3"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-gray-800">
            {item.pengirim?.nama || "Pengguna"}
          </span>
          <span className="text-xs text-gray-400">
            {item.dikirim_pada
              ? new Date(item.dikirim_pada).toLocaleString("id-ID")
              : ""}
          </span>
        </div>

        <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
          {item.isi_pesan}
        </p>
      </div>
    ))
  )}
</div>






                <form onSubmit={handlePesan} className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    value={pesan}
                    onChange={(e) => setPesan(e.target.value)}
                    placeholder="Tulis balasan atau pesan..."
                    className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm"
                  />
                  <button
                    disabled={isSendingMessage || !pesan.trim()}
                    className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
                  >
                    {isSendingMessage ? "Mengirim..." : "Kirim"}
                  </button>
                </form>
              </div>
            </div>

            <button
              onClick={() => setSelected(null)}
              className="mt-6 w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default PenilaianTugas;