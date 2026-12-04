import { useState, useRef, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  useTugasKelasMurid,
  useChatTugas,
} from "../../../costomHook/CostomhookMurid/KelasMuridTugas";
import { uploadFileCloudinary } from "../../../config/Cloudinary.Config";
import ResourceLink from "../../../components/ResourceLink";
import ModalPreviewPdf from "../../../components/ModalPriviewPdf";
import {
  FiX,
  FiMessageSquare,
  FiSend,
  FiCornerUpLeft,
  FiTrash2,
  FiClock,
  FiEye,
} from "react-icons/fi";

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

const isFilePdf = (teks = "") => {
  if (!teks || typeof teks !== "string") return false;
  const bersih = teks.split("?")[0].toLowerCase();
  return bersih.endsWith(".pdf");
};

// ==========================================
// KOMPONEN UTAMA TUGAS KELAS MURID
// ==========================================

function TugasKelasMurid() {
  const { id_kelas } = useParams();

  // State Modal & Form Pengerjaan
  const [tugasDetail, setTugasDetail] = useState(null);
  const [tugasKerjakan, setTugasKerjakan] = useState(null);
  const [jawabanTeks, setJawabanTeks] = useState("");
  const [lampiranBaru, setLampiranBaru] = useState([]);
  const [pdfPreview, setPdfPreview] = useState(null);

  // State Khusus Chat
  const [tugasChat, setTugasChat] = useState(null);
  const [isiChatBaru, setIsiChatBaru] = useState("");
  const [pesanBalas, setPesanBalas] = useState(null);
  const [pesanHapus, setPesanHapus] = useState(null);
  const [pesanErrorChat, setPesanErrorChat] = useState("");

  // State Loading & Notifikasi
  const [isUploading, setIsUploading] = useState(false);
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanErrorForm, setPesanErrorForm] = useState("");

  const chatContainerRef = useRef(null);

  // Hook Tugas & Mutasi Kumpul/Hapus
  const {
    tugas: daftarTugas,
    isLoading: loadingTugas,
    isError: errorTugas,
    error: kesalahanTugas,
    refetch: refetchTugas,
    kumpulkanTugas,
    isSubmitting,
    hapusPengumpulan,
    isDeletingSubmission,
  } = useTugasKelasMurid(id_kelas);

  // Hook Chat Tugas Grup
  const {
    pesan: listChat,
    isLoading: loadingChat,
    isError: errorChat,
    error: kesalahanChat,
    kirimPesan,
    isSending,
    hapusPesan,
    isDeletingMessage,
  } = useChatTugas(tugasChat?.id_tugas);

  const sedangMemproses = isUploading || isSubmitting;

  // ID pengguna aktif (dari token JWT atau fallback relasi pengumpulan murid)
  const idPenggunaAktif =
    ambilIdPenggunaAktif() ||
    tugasChat?.pengumpulan?.id_siswa ||
    daftarTugas.find((t) => t.pengumpulan?.id_siswa)?.pengumpulan?.id_siswa ||
    null;

  // Autoscroll ke pesan terbaru
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [listChat, tugasChat]);

  // ==========================================
  // HANDLER TUTUP MODAL CHAT
  // ==========================================

  const tutupModalChat = () => {
    if (isSending || isDeletingMessage) return;
    setTugasChat(null);
    setIsiChatBaru("");
    setPesanBalas(null);
    setPesanHapus(null);
    setPesanErrorChat("");
  };

  // ==========================================
  // HANDLER KIRIM CHAT & REPLY
  // ==========================================

  const handleKirimChat = async (e) => {
    e.preventDefault();
    if (!tugasChat || isSending || isDeletingMessage) return;

    const teksBersih = isiChatBaru.trim();
    if (!teksBersih) {
      setPesanErrorChat("Pesan tidak boleh kosong.");
      return;
    }

    setPesanErrorChat("");

    try {
      await kirimPesan({
        id_tugas: tugasChat.id_tugas,
        data: {
          isi_pesan: teksBersih,
          reply: pesanBalas
            ? {
                id_pesan: pesanBalas.id_pesan,
                pengirim: pesanBalas.pengirim,
                text: pesanBalas.text,
              }
            : null,
        },
      });

      setIsiChatBaru("");
      setPesanBalas(null);
    } catch (err) {
      setPesanErrorChat(getErrorMessage(err));
    }
  };

  // ==========================================
  // HANDLER HAPUS PESAN CHAT
  // ==========================================

  const handleKonfirmasiHapusPesan = async () => {
    if (!tugasChat || !pesanHapus || isDeletingMessage) return;

    setPesanErrorChat("");

    try {
      await hapusPesan({
        id_tugas: tugasChat.id_tugas,
        id_pesan: pesanHapus.id_pesan,
      });

      if (pesanBalas?.id_pesan === pesanHapus.id_pesan) {
        setPesanBalas(null);
      }

      setPesanHapus(null);
    } catch (err) {
      setPesanErrorChat(getErrorMessage(err));
      setPesanHapus(null);
    }
  };

  // ==========================================
  // BUKA & TUTUP MODAL KERJAKAN TUGAS
  // ==========================================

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

  // ==========================================
  // VALIDASI & PILIH FILE LAMPIRAN
  // ==========================================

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

  const hapusFileDipilih = (index) => {
    setLampiranBaru((prev) => prev.filter((_, i) => i !== index));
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

          if (!urlFile) throw new Error(`Gagal mengunggah file ${file.name}.`);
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
      `Hapus pengumpulan untuk tugas "${tugas.judul}"? Anda dapat mengirim ulang jawaban setelahnya.`
    );
    if (!konfirmasi) return;

    setPesanSukses("");
    try {
      const response = await hapusPengumpulan(tugas.id_tugas);
      setPesanSukses(response?.message || "Pengumpulan tugas berhasil dihapus.");
      if (tugasDetail?.id_tugas === tugas.id_tugas) setTugasDetail(null);
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Tugas Kelas</h2>
          <p className="mt-1 text-sm text-gray-500">
            Kerjakan tugas yang diberikan guru dan pantau status pengumpulan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => refetchTugas()}
          className="w-fit rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
        >
          Muat Ulang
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
              type="button"
              onClick={() => refetchTugas()}
              className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm text-white"
            >
              Coba Lagi
            </button>
          </div>
        ) : daftarTugas.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <h3 className="font-semibold text-gray-800">Belum Ada Tugas</h3>
            <p className="mt-1 text-sm text-gray-500">
              Tugas yang dibagikan guru ke kelas ini akan muncul di sini.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {daftarTugas.map((tugas) => {
              const sudahDikerjakan = Boolean(tugas.sudah_dikerjakan);
              const sudahDinilai = Boolean(tugas.pengumpulan?.penilaian);

              return (
                <div
                  key={tugas.id_tugas}
                  className="px-5 py-5 transition hover:bg-slate-50/50"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-gray-900">
                          {tugas.judul}
                        </h3>
                        <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                          {tugas.jenis_tugas}
                        </span>
                        {sudahDikerjakan ? (
                          <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            {sudahDinilai
                              ? `Sudah Dinilai (${tugas.pengumpulan.penilaian.nilai})`
                              : "Sudah Dikerjakan"}
                          </span>
                        ) : (
                          <span className="rounded-md bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                            Belum Dikerjakan
                          </span>
                        )}
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                        {tugas.deskripsi || "Tidak ada deskripsi tugas."}
                      </p>
                      <div className="mt-3 grid grid-cols-1 gap-2 text-xs font-medium text-gray-500 sm:grid-cols-3">
                        <p>
                          <span className="text-gray-400">Dibuat:</span>{" "}
                          {formatTanggal(tugas.dibuat_pada)}
                        </p>
                        <p>
                          <span className="text-gray-400">Tenggat:</span>{" "}
                          {formatTanggal(tugas.tenggat_waktu)}
                        </p>
                        <p>
                          <span className="text-gray-400">Lampiran Soal:</span>{" "}
                          {tugas.file_tugas?.length || 0} file
                        </p>
                      </div>
                    </div>

                    {/* TOMBOL AKSI MURID */}
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setTugasDetail(tugas)}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
                      >
                        Detail
                      </button>

                      {/* BUTTON CHAT GRUP TUGAS */}
                      <button
                        type="button"
                        onClick={() => {
                          setPesanErrorChat("");
                          setPesanHapus(null);
                          setPesanBalas(null);
                          setTugasChat(tugas);
                        }}
                        className="flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100/70"
                      >
                        <FiMessageSquare className="h-4 w-4" />
                        Diskusi
                      </button>

                      {!sudahDikerjakan ? (
                        <button
                          type="button"
                          onClick={() => bukaModalKerjakan(tugas)}
                          className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-800"
                        >
                          Kerjakan Tugas
                        </button>
                      ) : (
                        !sudahDinilai && (
                          <button
                            type="button"
                            onClick={() => handleHapusPengumpulan(tugas)}
                            disabled={isDeletingSubmission}
                            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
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

      {/* ================================= */}
      {/* MODAL DISKUSI/CHAT GRUP TUGAS */}
      {/* ================================= */}
      {tugasChat && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-gray-900/60 p-0 backdrop-blur-xs transition-all duration-300 sm:p-4"
          onClick={tutupModalChat}
        >
          <div
            className="flex h-full w-full max-w-md flex-col overflow-hidden bg-white shadow-2xl sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Diskusi */}
            <div className="flex items-center justify-between border-b border-gray-100 bg-slate-50 px-5 py-4">
              <div className="min-w-0">
                <h3 className="truncate font-bold text-gray-900">
                  Ruang Diskusi Tugas
                </h3>
                <p className="mt-0.5 truncate text-xs font-semibold text-blue-600">
                  {tugasChat.judul}
                </p>
              </div>
              <button
                type="button"
                onClick={tutupModalChat}
                disabled={isSending || isDeletingMessage}
                className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            {/* Banner Error Chat */}
            {pesanErrorChat && (
              <div
                role="alert"
                className="flex items-center justify-between border-b border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
              >
                <span>{pesanErrorChat}</span>
                <button
                  type="button"
                  onClick={() => setPesanErrorChat("")}
                  className="ml-2 font-bold hover:underline"
                >
                  Tutup
                </button>
              </div>
            )}

            {/* Banner Konfirmasi Hapus Pesan */}
            {pesanHapus && (
              <div className="border-b border-red-200 bg-red-50/90 px-4 py-3 text-xs">
                <p className="font-semibold text-red-800">
                  Hapus pesan ini secara permanen?
                </p>
                <p className="mt-1 truncate italic text-red-700">
                  &ldquo;{pesanHapus.isi_pesan}&rdquo;
                </p>
                <div className="mt-2.5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPesanHapus(null)}
                    disabled={isDeletingMessage}
                    className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleKonfirmasiHapusPesan}
                    disabled={isDeletingMessage}
                    className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                  >
                    {isDeletingMessage ? "Menghapus..." : "Ya, Hapus"}
                  </button>
                </div>
              </div>
            )}

            {/* List Chat Scroll Area */}
            <div
              ref={chatContainerRef}
              className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-slate-50/50 p-5"
            >
              {loadingChat ? (
                <div className="py-10 text-center text-xs text-gray-400">
                  Menghubungkan ke forum...
                </div>
              ) : errorChat ? (
                <div className="py-10 text-center text-xs text-red-500">
                  {getErrorMessage(kesalahanChat)}
                </div>
              ) : listChat.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
                  <FiMessageSquare className="mb-3 h-12 w-12 text-slate-300" />
                  <p className="text-sm font-bold text-gray-700">
                    Belum ada obrolan
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Jadilah yang pertama untuk menanyakan atau mengulas tugas ini!
                  </p>
                </div>
              ) : (
                listChat.map((msg) => {
                  const apakahGuru = msg.pengirim?.peran === "GURU";
                  const apakahPesanSendiri =
                    Boolean(idPenggunaAktif) &&
                    msg.id_pengirim === idPenggunaAktif;

                  return (
                    <div key={msg.id_pesan} className="flex gap-2.5">
                      {/* Avatar */}
                      {msg.pengirim?.foto_profil ? (
                        <img
                          src={msg.pengirim.foto_profil}
                          alt={msg.pengirim?.nama || "Avatar"}
                          className="mt-0.5 h-8 w-8 shrink-0 rounded-full border border-blue-100 object-cover"
                        />
                      ) : (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10px] font-extrabold uppercase text-white shadow-xs">
                          {dapatkanInisial(msg.pengirim?.nama)}
                        </div>
                      )}

                      {/* Balon Chat */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-1.5">
                          <span
                            className={`text-xs font-bold ${
                              apakahGuru ? "text-blue-700" : "text-gray-900"
                            }`}
                          >
                            {msg.pengirim?.nama}
                          </span>
                          {apakahGuru && (
                            <span className="rounded-sm bg-blue-100 px-1 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-blue-800">
                              Guru
                            </span>
                          )}
                          {apakahPesanSendiri && (
                            <span className="rounded-sm bg-slate-200 px-1 py-0.5 text-[9px] font-semibold text-slate-700">
                              Anda
                            </span>
                          )}
                        </div>

                        <div className="group relative mt-1 flex items-center gap-1.5">
                          <div
                            className={`inline-block max-w-full rounded-lg px-3 py-2 text-sm text-gray-800 shadow-xs ${
                              apakahGuru
                                ? "border border-blue-100/50 bg-blue-50/70"
                                : apakahPesanSendiri
                                ? "border border-blue-200 bg-blue-50/40"
                                : "border border-gray-200 bg-white"
                            }`}
                          >
                            {/* Quote Reply */}
                            {msg.reply && (
                              <div className="mb-1.5 rounded-r-md border-l-2 border-blue-400 bg-slate-100 p-1.5 text-[11px] text-gray-500">
                                <p className="font-bold text-gray-700">
                                  {msg.reply.pengirim}
                                </p>
                                <p className="truncate">{msg.reply.text}</p>
                              </div>
                            )}
                            <p className="wrap-break-word">{msg.isi_pesan}</p>
                          </div>

                          {/* Aksi Balas & Hapus Pesan */}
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
                              disabled={isSending || isDeletingMessage}
                              className="rounded-md p-1 text-gray-400 transition hover:bg-slate-100 hover:text-blue-600 disabled:opacity-50"
                              title="Balas pesan ini"
                            >
                              <FiCornerUpLeft className="h-3.5 w-3.5" />
                            </button>

                            {apakahPesanSendiri && (
                              <button
                                type="button"
                                onClick={() => {
                                  setPesanErrorChat("");
                                  setPesanHapus({
                                    id_pesan: msg.id_pesan,
                                    isi_pesan: msg.isi_pesan,
                                  });
                                }}
                                disabled={isSending || isDeletingMessage}
                                className="rounded-md p-1 text-gray-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                title="Hapus pesan"
                              >
                                <FiTrash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="mt-1 flex items-center gap-1.5 text-[9px] text-gray-400">
                          <FiClock className="h-3 w-3" />
                          <span>{formatTanggal(msg.dikirim_pada)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Banner Mode Balas */}
            {pesanBalas && (
              <div className="flex items-center justify-between border-t border-blue-100 bg-blue-50 px-4 py-2 text-xs text-blue-800">
                <div className="min-w-0">
                  <span className="font-bold">
                    Membalas {pesanBalas.pengirim}:{" "}
                  </span>
                  <span className="block max-w-xs truncate italic">
                    {pesanBalas.text}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setPesanBalas(null)}
                  className="rounded-full p-1 hover:bg-blue-100"
                >
                  <FiX className="h-4 w-4 text-blue-700" />
                </button>
              </div>
            )}

            {/* Form Kirim Chat */}
            <form
              onSubmit={handleKirimChat}
              className="flex items-center gap-2 border-t border-gray-150 bg-white p-4"
            >
              <input
                type="text"
                value={isiChatBaru}
                onChange={(e) => {
                  setIsiChatBaru(e.target.value);
                  if (pesanErrorChat) setPesanErrorChat("");
                }}
                placeholder={
                  isSending
                    ? "Sedang mengirim..."
                    : isDeletingMessage
                    ? "Menghapus pesan..."
                    : "Tulis pesan diskusi di sini..."
                }
                disabled={isSending || isDeletingMessage || loadingChat}
                className="flex-1 rounded-full border border-gray-300 bg-slate-50 px-4 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={
                  !isiChatBaru.trim() || isSending || isDeletingMessage
                }
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
              >
                <FiSend className="mr-0.5 h-4 w-4 rotate-45 transform" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================================= */}
      {/* MODAL KERJAKAN TUGAS */}
      {/* ================================= */}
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
                <h3 className="text-lg font-bold text-gray-900">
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
                <FiX className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleKumpulkanTugas} className="space-y-5 p-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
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
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-200"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Lampiran File (Opsional jika jawaban teks sudah diisi)
                </label>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  onChange={handlePilihLampiran}
                  disabled={sedangMemproses}
                  className="block w-full cursor-pointer rounded-lg border border-gray-300 bg-gray-50 text-sm file:mr-4 file:border-0 file:bg-blue-50 file:px-4 file:py-2.5 file:font-semibold file:text-blue-700"
                />
                <p className="mt-1.5 text-xs text-gray-400">
                  Format: PDF, JPG, PNG, DOC, DOCX (Maks. 3 file, @10 MB).
                </p>

                {lampiranBaru.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {lampiranBaru.map((file, idx) => (
                      <div
                        key={`${file.name}-${idx}`}
                        className="flex items-center justify-between rounded-lg border border-gray-200 bg-slate-50 p-2.5 text-sm"
                      >
                        <span className="truncate font-medium text-gray-700">
                          {file.name}
                        </span>

                        <div className="ml-3 flex shrink-0 items-center gap-3">
                          {isFilePdf(file.name) && (
                            <button
                              type="button"
                              onClick={() =>
                                setPdfPreview({
                                  nama_file: file.name,
                                  sumber: file,
                                })
                              }
                              className="text-xs font-semibold text-blue-600 hover:underline"
                            >
                              Preview
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => hapusFileDipilih(idx)}
                            disabled={sedangMemproses}
                            className="text-xs font-semibold text-red-600 hover:underline"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {pesanErrorForm && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
                  {pesanErrorForm}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={tutupModalKerjakan}
                  disabled={sedangMemproses}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={sedangMemproses}
                  className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 disabled:opacity-60"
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
                <h2 className="text-lg font-bold text-gray-900">
                  Detail Tugas
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Informasi lengkap tugas dan status pengerjaan Anda.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTugasDetail(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
              <div>
                <p className="text-xs font-semibold tracking-wider text-gray-400">
                  JUDUL TUGAS
                </p>
                <p className="mt-1 font-bold text-gray-900">
                  {tugasDetail.judul}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold tracking-wider text-gray-400">
                  DESKRIPSI
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
                  {tugasDetail.deskripsi || "-"}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-gray-400">
                    JENIS TUGAS
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-700">
                    {tugasDetail.jenis_tugas}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wider text-gray-400">
                    TENGGAT WAKTU
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-700">
                    {formatTanggal(tugasDetail.tenggat_waktu)}
                  </p>
                </div>
              </div>

              {tugasDetail.link_kuis?.url_kuis && (
                <div>
                  <p className="text-xs font-semibold tracking-wider text-gray-400">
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
                <p className="text-xs font-semibold tracking-wider text-gray-400">
                  LAMPIRAN DARI GURU
                </p>
                {tugasDetail.file_tugas?.length > 0 ? (
                  <div className="mt-2 space-y-2">
                    {tugasDetail.file_tugas.map((file) => (
                      <div key={file.id_file} className="flex items-center gap-2">
                        <div className="min-w-0 flex-1">
                          <ResourceLink
                            href={file.alamat_file}
                            name={file.nama_file}
                            className="w-full justify-between"
                          />
                        </div>

                        {(isFilePdf(file.nama_file) ||
                          isFilePdf(file.alamat_file)) && (
                          <button
                            type="button"
                            onClick={() =>
                              setPdfPreview({
                                nama_file: file.nama_file,
                                sumber: file.alamat_file,
                              })
                            }
                            title="Preview PDF"
                            className="flex shrink-0 items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            <FiEye className="h-4 w-4" />
                            <span>Preview</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-sm font-medium text-gray-500">
                    Tidak ada lampiran dari guru.
                  </p>
                )}
              </div>

              {tugasDetail.pengumpulan && (
                <div className="space-y-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase text-blue-800">
                      Jawaban Anda ({tugasDetail.pengumpulan.status})
                    </p>
                    <span className="text-xs font-medium text-gray-500">
                      {formatTanggal(tugasDetail.pengumpulan.dikumpulkan_pada)}
                    </span>
                  </div>

                  {tugasDetail.pengumpulan.jawaban_teks && (
                    <p className="whitespace-pre-wrap rounded-lg border border-blue-50 bg-white p-3 text-sm text-gray-800">
                      {tugasDetail.pengumpulan.jawaban_teks}
                    </p>
                  )}

                  {parseDaftarLampiran(tugasDetail.pengumpulan.alamat_file)
                    .length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-gray-600">
                        Lampiran Jawaban:
                      </p>
                      {parseDaftarLampiran(
                        tugasDetail.pengumpulan.alamat_file
                      ).map((url, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <div className="min-w-0 flex-1">
                            <ResourceLink
                              href={url}
                              name={`Lampiran jawaban ${idx + 1}`}
                              className="w-full justify-between bg-white/80"
                            />
                          </div>

                          {isFilePdf(url) && (
                            <button
                              type="button"
                              onClick={() =>
                                setPdfPreview({
                                  nama_file: `Lampiran jawaban ${idx + 1}.pdf`,
                                  sumber: url,
                                })
                              }
                              title="Preview PDF"
                              className="flex shrink-0 items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                            >
                              <FiEye className="h-4 w-4" />
                              <span>Preview</span>
                            </button>
                          )}
                        </div>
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
                  className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
                >
                  Kerjakan Tugas
                </button>
              ) : (
                <div />
              )}
              <button
                type="button"
                onClick={() => setTugasDetail(null)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================= */}
      {/* MODAL PREVIEW PDF */}
      {/* ================================= */}
      {pdfPreview && (
        <ModalPreviewPdf
          file={pdfPreview}
          onClose={() => setPdfPreview(null)}
        />
      )}
    </div>
  );
}

export default TugasKelasMurid;