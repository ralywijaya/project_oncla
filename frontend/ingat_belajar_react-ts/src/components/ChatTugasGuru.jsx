import { useState, useEffect } from "react";

import {
  useAmbilChatTugas,
  useKirimPesanTugas,
} from "../costomHook/PenilaianTugasGuru";

// ==========================================
// HELPER
// ==========================================

const formatTanggal = (tanggal) => {
  if (!tanggal) return "-";

  return new Date(tanggal).toLocaleString("id-ID", {
    dateStyle: "short",
    timeStyle: "short",
  });
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Gagal memuat percakapan."
  );
};

// ==========================================
// KOMPONEN MODAL CHAT TUGAS
// ==========================================

function ModalChatTugas({ tugas, id_kelas, onClose }) {
  const [idPengumpulanAktif, setIdPengumpulanAktif] = useState(null);
  const [isiPesan, setIsiPesan] = useState("");
  const [pesanError, setPesanError] = useState("");

  const {
    data: responseChat,
    isLoading,
    isError,
    error,
    refetch,
  } = useAmbilChatTugas(tugas?.id_tugas, id_kelas);

  const kirimPesanMutation = useKirimPesanTugas(
    tugas?.id_tugas,
    id_kelas
  );

  const daftarDiskusi = responseChat?.data || [];

  // Pilih percakapan pertama otomatis saat data termuat
  useEffect(() => {
    if (!idPengumpulanAktif && daftarDiskusi.length > 0) {
      setIdPengumpulanAktif(daftarDiskusi[0].id_pengumpulan);
    }
  }, [daftarDiskusi, idPengumpulanAktif]);

  const diskusiAktif = daftarDiskusi.find(
    (item) => item.id_pengumpulan === idPengumpulanAktif
  );

  const handleKirim = async (e) => {
    e.preventDefault();

    if (!isiPesan.trim() || !idPengumpulanAktif) return;

    setPesanError("");

    try {
      await kirimPesanMutation.mutateAsync({
        id_pengumpulan: idPengumpulanAktif,
        isi_pesan: isiPesan.trim(),
      });

      setIsiPesan("");
    } catch (err) {
      setPesanError(getErrorMessage(err));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="my-auto flex h-[80vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}

        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Chat Tugas: {tugas?.judul}
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              Percakapan dan pertanyaan murid terkait pengumpulan tugas.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            ✕
          </button>
        </div>

        {/* BODY */}

        {isLoading ? (
          <div className="flex flex-1 items-center justify-center text-sm text-gray-500">
            Memuat percakapan murid...
          </div>
        ) : isError ? (
          <div className="flex flex-1 flex-col items-center justify-center p-5 text-center">
            <p className="text-sm text-red-600">{getErrorMessage(error)}</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-sm text-white"
            >
              Coba Lagi
            </button>
          </div>
        ) : daftarDiskusi.length === 0 ? (
          <div className="flex flex-1 items-center justify-center p-5 text-center text-sm text-gray-500">
            Belum ada murid yang mengumpulkan tugas untuk memulai chat.
          </div>
        ) : (
          <div className="flex flex-1 overflow-hidden">
            {/* DAFTAR MURID DI KIRI */}

            <div className="w-1/3 overflow-y-auto border-r border-gray-200 bg-gray-50">
              {daftarDiskusi.map((item) => {
                const aktif = item.id_pengumpulan === idPengumpulanAktif;
                const jumlahPesan = item.pesan_tugas?.length || 0;

                return (
                  <button
                    key={item.id_pengumpulan}
                    type="button"
                    onClick={() => setIdPengumpulanAktif(item.id_pengumpulan)}
                    className={`flex w-full items-center justify-between border-b border-gray-100 px-4 py-3.5 text-left transition ${
                      aktif
                        ? "bg-blue-50 text-blue-800"
                        : "hover:bg-gray-100 text-gray-800"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {item.pengguna?.nama}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {jumlahPesan > 0
                          ? item.pesan_tugas[jumlahPesan - 1].isi_pesan
                          : "Belum ada pesan"}
                      </p>
                    </div>

                    {jumlahPesan > 0 && (
                      <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
                        {jumlahPesan}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* AREA PESAN DI KANAN */}

            <div className="flex flex-1 flex-col bg-white">
              {diskusiAktif ? (
                <>
                  {/* INFO MURID */}

                  <div className="border-b border-gray-100 px-4 py-3">
                    <p className="text-sm font-semibold text-gray-900">
                      {diskusiAktif.pengguna?.nama}
                    </p>
                    <p className="text-xs text-gray-500">
                      {diskusiAktif.pengguna?.email}
                    </p>
                  </div>

                  {/* LIST BUBBLE CHAT */}

                  <div className="flex-1 space-y-3 overflow-y-auto bg-gray-50/60 p-4">
                    {diskusiAktif.pesan_tugas?.length === 0 ? (
                      <p className="py-10 text-center text-xs text-gray-400">
                        Belum ada pesan dari murid ini. Kirim pesan untuk memulai diskusi.
                      </p>
                    ) : (
                      diskusiAktif.pesan_tugas.map((pesan) => {
                        const adalahGuru = pesan.pengirim?.peran === "GURU";

                        return (
                          <div
                            key={pesan.id_pesan}
                            className={`flex flex-col ${
                              adalahGuru ? "items-end" : "items-start"
                            }`}
                          >
                            <div
                              className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm shadow-sm ${
                                adalahGuru
                                  ? "bg-blue-700 text-white"
                                  : "border border-gray-200 bg-white text-gray-800"
                              }`}
                            >
                              <p className="mb-1 text-[11px] font-semibold opacity-75">
                                {pesan.pengirim?.nama}
                              </p>
                              <p className="whitespace-pre-wrap">
                                {pesan.isi_pesan}
                              </p>
                            </div>
                            <span className="mt-1 text-[11px] text-gray-400">
                              {formatTanggal(pesan.dikirim_pada)}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* FORM BALAS PESAN */}

                  <form
                    onSubmit={handleKirim}
                    className="border-t border-gray-200 bg-white p-3"
                  >
                    {pesanError && (
                      <p className="mb-2 text-xs text-red-600">{pesanError}</p>
                    )}

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={isiPesan}
                        onChange={(e) => setIsiPesan(e.target.value)}
                        disabled={kirimPesanMutation.isPending}
                        placeholder="Tulis balasan untuk murid..."
                        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                      />

                      <button
                        type="submit"
                        disabled={
                          kirimPesanMutation.isPending || !isiPesan.trim()
                        }
                        className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
                      >
                        {kirimPesanMutation.isPending
                          ? "Mengirim..."
                          : "Kirim"}
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="flex flex-1 items-center justify-center text-sm text-gray-400">
                  Pilih murid di sebelah kiri untuk membuka percakapan.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ModalChatTugas;