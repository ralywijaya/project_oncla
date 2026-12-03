import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import api from "../../api";

// ==========================================
// GLOBAL QUERY KEY TUGAS MURID
// ==========================================

export const tugasMuridKeys = {
  all: ["tugas-murid"],
  kelas: (id_kelas) => ["tugas-murid", "kelas", id_kelas],
  semua: ["tugas-murid", "semua"],
    pesan: (id_tugas) => ["tugas-murid", "pesan", id_tugas], 
};

// ==========================================
// FUNGSI API
// ==========================================


// ==========================================
// API TAMBAHAN CHAT
// ==========================================
const ambilPesanTugas = async (id_tugas) => {
  const response = await api.get(`/TugasMurid/${id_tugas}/pesan`);
  return response.data.data;
};
const hapusPesanTugas = async ({ id_tugas, id_pesan }) => {
  const response = await api.delete(
    `/TugasMurid/${id_tugas}/pesan/${id_pesan}`
  );
  return response.data;
};

const kirimPesanTugas = async ({ id_tugas, data }) => {
  const response = await api.post(`/TugasMurid/${id_tugas}/pesan`, data);
  return response.data;
};

// ==========================================
// 3. HOOK KHUSUS CHAT TUGAS GRUP
// ==========================================

const ambilTugasKelasMurid = async (id_kelas) => {
  const response = await api.get(`/TugasMurid/Kelas/${id_kelas}`);
  return response.data.data;
};

const ambilSemuaTugasMurid = async () => {
  const response = await api.get("/TugasMurid/Semua");
  return response.data;
};

const kumpulkanTugasMurid = async ({ id_tugas, data }) => {
  const response = await api.post(`/TugasMurid/${id_tugas}/Kumpulkan`, data);
  return response.data;
};

const hapusPengumpulanTugasMurid = async (id_tugas) => {
  const response = await api.delete(`/TugasMurid/${id_tugas}/Kumpulkan`);
  return response.data;
};

// ==========================================
// 1. HOOK TUGAS PER KELAS & PENGUMPULAN
// ==========================================
// ==========================================
// API TAMBAHAN CHAT
// ==========================================





// ==========================================
// 3. HOOK KHUSUS CHAT TUGAS GRUP
// ==========================================

export const useChatTugas = (id_tugas) => {
  const queryClient = useQueryClient();

  const queryChat = useQuery({
    queryKey: tugasMuridKeys.pesan(id_tugas),
    queryFn: () => ambilPesanTugas(id_tugas),
    enabled: Boolean(id_tugas),
    refetchInterval: 3000,
    staleTime: 0,
  });

  const segarkanChat = () => {
    queryClient.invalidateQueries({
      queryKey: tugasMuridKeys.pesan(id_tugas),
    });
  };

  const mutationKirim = useMutation({
    mutationFn: kirimPesanTugas,
    onSuccess: segarkanChat,
  });

  const mutationHapus = useMutation({
    mutationFn: hapusPesanTugas,
    onSuccess: segarkanChat,
  });

  return {
    pesan: queryChat.data ?? [],
    isLoading: queryChat.isLoading,
    isError: queryChat.isError,
    error: queryChat.error,
    kirimPesan: mutationKirim.mutateAsync,
    isSending: mutationKirim.isPending,
    hapusPesan: mutationHapus.mutateAsync,
    isDeletingMessage: mutationHapus.isPending,
  };
};




export const useTugasKelasMurid = (id_kelas) => {
  const queryClient = useQueryClient();

  const queryTugas = useQuery({
    queryKey: tugasMuridKeys.kelas(id_kelas),
    queryFn: () => ambilTugasKelasMurid(id_kelas),
    enabled: Boolean(id_kelas),
    staleTime: 1000 * 60 * 2,
  });

  // Perbarui seluruh cache tugas & dashboard secara otomatis
  const segarkanCache = () => {
    queryClient.invalidateQueries({ queryKey: tugasMuridKeys.all });
    queryClient.invalidateQueries({ queryKey: ["dashboard-murid"] });
  };

  const mutationKumpulkan = useMutation({
    mutationFn: kumpulkanTugasMurid,
    onSuccess: segarkanCache,
  });

  const mutationHapusPengumpulan = useMutation({
    mutationFn: hapusPengumpulanTugasMurid,
    onSuccess: segarkanCache,
  });

  return {
    tugas: queryTugas.data ?? [],
    isLoading: queryTugas.isLoading,
    isError: queryTugas.isError,
    error: queryTugas.error,
    refetch: queryTugas.refetch,
    kumpulkanTugas: mutationKumpulkan.mutateAsync,
    isSubmitting: mutationKumpulkan.isPending,
    hapusPengumpulan: mutationHapusPengumpulan.mutateAsync,
    isDeletingSubmission: mutationHapusPengumpulan.isPending,
  };
};

// ==========================================
// 2. HOOK SEMUA TUGAS DARI SELURUH KELAS
// ==========================================

export const useSemuaTugasMurid = () => {
  const query = useQuery({
    queryKey: tugasMuridKeys.semua,
    queryFn: ambilSemuaTugasMurid,
    staleTime: 1000 * 60 * 2,
  });

  return {
    semuaTugas: query.data?.data ?? [],
    tugasBelumDikerjakan: query.data?.tugas_belum_dikerjakan ?? [],
    tugasSudahDikerjakan: query.data?.tugas_sudah_dikerjakan ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};