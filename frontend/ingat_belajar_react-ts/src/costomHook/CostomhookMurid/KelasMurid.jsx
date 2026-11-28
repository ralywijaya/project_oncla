import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import api from "../../api";

// ==========================================
// GLOBAL QUERY KEY
// ==========================================

export const kelasMuridKeys = {
  all: ["kelas-murid"],
};

// ==========================================
// 1. AMBIL DATA KELAS MURID
// ==========================================

const ambilKelasMurid = async () => {
  const response = await api.get("/KelasMurid");

  return response.data.data;
};

// ==========================================
// 2. GABUNG KELAS DENGAN KODE
// ==========================================

const gabungKelas = async (data) => {
  const response = await api.post(
    "/KelasMurid/GabungKelas",
    data
  );

  return response.data;
};

// ==========================================
// 3. GLOBAL CUSTOM HOOK
// ==========================================

const useKelasMurid = () => {
  const queryClient = useQueryClient();

  // Pengambilan daftar kelas murid
  const queryKelas = useQuery({
    queryKey: kelasMuridKeys.all,
    queryFn: ambilKelasMurid,

    // Data dianggap masih fresh
    staleTime: Infinity,

    // Cache tidak dihapus otomatis
    gcTime: Infinity,

    // Tidak mengambil ulang ketika pindah halaman
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  // ==========================================
  // GABUNG KELAS
  // ==========================================

  const mutationGabung = useMutation({
    mutationFn: gabungKelas,

    onSuccess: () => {
      // Langsung perbarui daftar kelas murid tanpa refresh manual
      queryClient.invalidateQueries({
        queryKey: kelasMuridKeys.all,
      });
    },
  });

  return {
    kelas: queryKelas.data ?? [],

    isLoading: queryKelas.isLoading,
    isError: queryKelas.isError,
    error: queryKelas.error,

    refetch: queryKelas.refetch,

    gabungKelas: mutationGabung.mutateAsync,
    isJoining: mutationGabung.isPending,
  };
};

export default useKelasMurid;