import { useState, useRef, useEffect } from "react";
import {
  FiX,
  FiMessageSquare,
  FiSend,
  FiCornerUpLeft,
  FiTrash2,
  FiClock,
  FiAward,
} from "react-icons/fi";

import {
  useAmbilChatTugas,
  useKirimPesanTugas,
  useHapusPesanTugas,
} from "../../../costomHook/PenilaianTugasGuru";

// ==========================================
// HELPER FORMAT TANGGAL, INISIAL, TOKEN & ERROR
// ==========================================

const formatTanggal = (tanggal) => {
  if (!tanggal) return "-";

  return new Date(tanggal).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const dapatkanInisial = (nama) => {
  if (!nama || nama === "-") return "?";
  const partNama = nama.trim().split(/\s+/);
  return partNama.length > 1
    ? (partNama[0][0] + partNama[1][0]).toUpperCase()
    : partNama[0].substring(0, 2).toUpperCase();
};

const ambilIdPenggunaAktif = () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) return null;

    const payloadBase64 = token.split(".")[1];
    if (!payloadBase64) return null;

    const payload = JSON.parse(atob(payloadBase64));
    return payload?.id_pengguna || payload?.id || null;
  } catch {
    return null;
  }
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Gagal memuat percakapan."
  );
};

// ==========================================
// KOMPONEN MODAL CHAT TUGAS GRUP (GURU)
// ==========================================

function ModalChatTugas({ tugas, id_kelas, onClose }) {
  const [isiPesan, setIsiPesan] = useState("");
  const [pesanBalas, setPesanBalas] = useState(null);
  const [pesanHapus, setPesanHapus] = useState(null);
  const [pesanError, setPesanError] = useState("");

  const chatContainerRef = useRef(null);
  const idGuruAktif = ambilIdPenggunaAktif();

  // React Query
  const {
    data: responseChat,
    isLoading,
    isError,
    error,
    refetch,
  } = useAmbilChatTugas(tugas?.id_tugas, id_kelas);

  const kirimPesanMutation = useKirimPesanTugas(tugas?.id_tugas, id_kelas);
  const hapusPesanMutation = useHapusPesanTugas(tugas?.id_tugas, id_kelas);

  const listChat = responseChat?.data || [];
  const sedangKirim = kirimPesanMutation.isPending;
  const sedangHapus = hapusPesanMutation.isPending;

  // Autoscroll ke pesan terbaru
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [listChat]);

  // ==========================================
  // HANDLER TUTUP MODAL
  // ==========================================

  const handleTutup = () => {
    if (sedangKirim || sedangHapus) return;
    setIsiPesan("");
    setPesanBalas(null);
    setPesanHapus(null);
    setPesanError("");
    onClose();
  };

  // ==========================================
  // HANDLER KIRIM & REPLY PESAN
  // ==========================================

  const handleKirim = async (e) => {
    e.preventDefault();
    if (sedangKirim || sedangHapus) return;

    const teksBersih = isiPesan.trim();
    if (!teksBersih) {
      setPesanError("Pesan tidak boleh kosong.");
      return;
    }

    setPesanError("");

    try {
      await kirimPesanMutation.mutateAsync({
        isi_pesan: teksBersih,
        reply: pesanBalas
          ? {
              id_pesan: pesanBalas.id_pesan,
              pengirim: pesanBalas.pengirim,
              text: pesanBalas.text,
            }
          : null,
      });

      setIsiPesan("");
      setPesanBalas(null);
    } catch (err) {
      setPesanError(getErrorMessage(err));
    }
  };

  // ==========================================
  // HANDLER HAPUS PESAN
  // ==========================================

  const handleKonfirmasiHapus = async () => {
    if (!pesanHapus || sedangHapus) return;

    setPesanError("");

    try {
      await hapusPesanMutation.mutateAsync(pesanHapus.id_pesan);

      if (pesanBalas?.id_pesan === pesanHapus.id_pesan) {
        setPesanBalas(null);
      }

      setPesanHapus(null);
    } catch (err) {
      setPesanError(getErrorMessage(err));
      setPesanHapus(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-gray-900/60 p-0 backdrop-blur-xs transition-all duration-300 sm:p-4"
      onClick={handleTutup}
    >
      <div
        className="flex h-full w-full max-w-md flex-col overflow-hidden bg-white shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-100 bg-slate-50 px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate font-bold text-gray-900">
                Ruang Diskusi Tugas
              </h2>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-800">
                <FiAward className="h-3 w-3" />
                Guru
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs font-semibold text-blue-600">
              {tugas?.judul}
            </p>
          </div>

          <button
            type="button"
            onClick={handleTutup}
            disabled={sedangKirim || sedangHapus}
            className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        {/* BANNER ERROR */}
        {pesanError && (
          <div
            role="alert"
            className="flex items-center justify-between border-b border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
          >
            <span>{pesanError}</span>
            <button
              type="button"
              onClick={() => setPesanError("")}
              className="ml-2 font-bold hover:underline"
            >
              Tutup
            </button>
          </div>
        )}

        {/* BANNER KONFIRMASI HAPUS PESAN */}
        {pesanHapus && (
          <div className="border-b border-red-200 bg-red-50/90 px-4 py-3 text-xs">
            <p className="font-semibold text-red-800">
              Hapus pesan dari {pesanHapus.nama_pengirim}?
            </p>
            <p className="mt-1 truncate italic text-red-700">
              &ldquo;{pesanHapus.isi_pesan}&rdquo;
            </p>
            <div className="mt-2.5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPesanHapus(null)}
                disabled={sedangHapus}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleKonfirmasiHapus}
                disabled={sedangHapus}
                className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {sedangHapus ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        )}

        {/* AREA DAFTAR PESAN GRUP */}
        <div
          ref={chatContainerRef}
          className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-slate-50/50 p-5"
        >
          {isLoading ? (
            <div className="py-12 text-center text-xs text-gray-500">
              Memuat percakapan kelas...
            </div>
          ) : isError ? (
            <div className="py-12 text-center">
              <p className="text-xs text-red-600">{getErrorMessage(error)}</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                Coba Lagi
              </button>
            </div>
          ) : listChat.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
              <FiMessageSquare className="mb-3 h-12 w-12 text-slate-300" />
              <p className="text-sm font-bold text-gray-700">
                Belum ada diskusi pada tugas ini
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Kirim pengumuman atau arahan pertama untuk seluruh murid di
                kelas.
              </p>
            </div>
          ) : (
            listChat.map((msg) => {
              const adalahGuru = msg.pengirim?.peran === "GURU";
              const adalahPesanSendiri =
                Boolean(idGuruAktif) && msg.id_pengirim === idGuruAktif;

              return (
                <div key={msg.id_pesan} className="flex gap-2.5">
                  {/* AVATAR DENGAN IDENTITAS KHUSUS GURU */}
                  {msg.pengirim?.foto_profil ? (
                    <img
                      src={msg.pengirim.foto_profil}
                      alt={msg.pengirim?.nama || "Avatar"}
                      className={`mt-0.5 h-8 w-8 shrink-0 rounded-full object-cover ${
                        adalahGuru
                          ? "ring-2 ring-indigo-500 ring-offset-1"
                          : "border border-gray-200"
                      }`}
                    />
                  ) : (
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold uppercase text-white shadow-xs ${
                        adalahGuru
                          ? "bg-linear-to-br from-indigo-600 to-blue-700 ring-2 ring-indigo-300"
                          : "bg-slate-600"
                      }`}
                    >
                      {dapatkanInisial(msg.pengirim?.nama)}
                    </div>
                  )}

                  {/* KONTEN BUBBLE CHAT */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-xs font-bold ${
                          adalahGuru ? "text-indigo-800" : "text-gray-900"
                        }`}
                      >
                        {msg.pengirim?.nama}
                      </span>

                      {adalahGuru && (
                        <span className="inline-flex items-center gap-0.5 rounded-md border border-indigo-200 bg-indigo-100 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-indigo-800">
                          <FiAward className="h-2.5 w-2.5" />
                          Pengajar
                        </span>
                      )}

                      {adalahPesanSendiri && (
                        <span className="rounded-sm bg-slate-200 px-1.5 py-0.5 text-[9px] font-semibold text-slate-700">
                          Anda
                        </span>
                      )}
                    </div>

                    <div className="group relative mt-1 flex items-center gap-1.5">
                      <div
                        className={`inline-block max-w-full rounded-xl px-3.5 py-2.5 text-sm shadow-xs ${
                          adalahGuru
                            ? "border border-indigo-200 bg-indigo-50/90 text-gray-900"
                            : "border border-gray-200 bg-white text-gray-800"
                        }`}
                      >
                        {/* QUOTE BALASAN (REPLY) */}
                        {msg.reply && (
                          <div
                            className={`mb-1.5 rounded-r-md border-l-2 p-1.5 text-[11px] ${
                              adalahGuru
                                ? "border-indigo-500 bg-white/80 text-gray-600"
                                : "border-blue-400 bg-slate-100 text-gray-500"
                            }`}
                          >
                            <p className="font-bold text-gray-800">
                              {msg.reply.pengirim}
                            </p>
                            <p className="truncate">{msg.reply.text}</p>
                          </div>
                        )}

                        <p className="whitespace-pre-wrap wrap-break-word">
                          {msg.isi_pesan}
                        </p>
                      </div>

                      {/* TOMBOL AKSI: REPLY & HAPUS */}
                      <div className="flex shrink-0 items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => {
                            setPesanHapus(null);
                            setPesanBalas({
                              id_pesan: msg.id_pesan,
                              pengirim: msg.pengirim?.nama || "Pengguna",
                              text: msg.isi_pesan,
                            });
                          }}
                          disabled={sedangKirim || sedangHapus}
                          className="rounded-md p-1 text-gray-400 transition hover:bg-slate-100 hover:text-indigo-600 disabled:opacity-50"
                          title="Balas pesan ini"
                        >
                          <FiCornerUpLeft className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setPesanError("");
                            setPesanHapus({
                              id_pesan: msg.id_pesan,
                              nama_pengirim: msg.pengirim?.nama || "Pengguna",
                              isi_pesan: msg.isi_pesan,
                            });
                          }}
                          disabled={sedangKirim || sedangHapus}
                          className="rounded-md p-1 text-gray-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          title="Hapus pesan"
                        >
                          <FiTrash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-1 flex items-center gap-1.5 text-[10px] text-gray-400">
                      <FiClock className="h-3 w-3" />
                      <span>{formatTanggal(msg.dikirim_pada)}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* BANNER MODE REPLY */}
        {pesanBalas && (
          <div className="flex items-center justify-between border-t border-indigo-100 bg-indigo-50 px-4 py-2 text-xs text-indigo-900">
            <div className="min-w-0">
              <span className="font-bold">
                Membalas {pesanBalas.pengirim}:{" "}
              </span>
              <span className="block max-w-xs truncate italic text-indigo-700">
                {pesanBalas.text}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPesanBalas(null)}
              className="rounded-full p-1 hover:bg-indigo-100"
            >
              <FiX className="h-4 w-4 text-indigo-700" />
            </button>
          </div>
        )}

        {/* FORM KIRIM PESAN */}
        <form
          onSubmit={handleKirim}
          className="flex items-center gap-2 border-t border-gray-200 bg-white p-4"
        >
          <input
            type="text"
            value={isiPesan}
            onChange={(e) => {
              setIsiPesan(e.target.value);
              if (pesanError) setPesanError("");
            }}
            placeholder={
              sedangKirim
                ? "Mengirim pesan..."
                : sedangHapus
                  ? "Menghapus pesan..."
                  : "Tulis arahan atau balasan untuk kelas..."
            }
            disabled={sedangKirim || sedangHapus || isLoading}
            className="flex-1 rounded-full border border-gray-300 bg-slate-50 px-4 py-2.5 text-sm text-gray-800 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!isiPesan.trim() || sedangKirim || sedangHapus}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
          >
            <FiSend className="mr-0.5 h-4 w-4 rotate-45 transform" />
          </button>
        </form>
      </div>
    </div>
  );
}

export default ModalChatTugas;
