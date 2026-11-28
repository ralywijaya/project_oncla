
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import api from "../api";

// ==========================================
// GLOBAL QUERY KEY
// ==========================================

export const kelasKeys = {
  all: ["kelas-guru"],
};

// ==========================================
// 1. AMBIL DATA KELAS
// ==========================================

const ambilKelasGuru = async () => {
  const response = await api.get("/KelasGuru");

  return response.data.data;
};

// ==========================================
// 2. BUAT KELAS
// ==========================================

const buatKelas = async (data) => {
  const response = await api.post(
    "/KelasGuru/BuatKelas",
    data
  );

  return response.data;
};

// ==========================================
// 3. EDIT KELAS
// ==========================================

const editKelas = async ({ id_kelas, data }) => {
  const response = await api.put(
    `/KelasGuru/EditKelas/${id_kelas}`,
    data
  );

  return response.data;
};

// ==========================================
// 4. GLOBAL CUSTOM HOOK
// ==========================================

const useKelasGuru = () => {
  const queryClient = useQueryClient();

  // Pengambilan kelas hanya melalui query ini
  const queryKelas = useQuery({
    queryKey: kelasKeys.all,
    queryFn: ambilKelasGuru,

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
  // BUAT KELAS
  // ==========================================

  const mutationBuat = useMutation({
    mutationFn: buatKelas,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: kelasKeys.all,
      });
    },
  });

  // ==========================================
  // EDIT KELAS
  // ==========================================

  const mutationEdit = useMutation({
    mutationFn: editKelas,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: kelasKeys.all,
      });
    },
  });

  return {
    kelas: queryKelas.data ?? [],

    isLoading: queryKelas.isLoading,
    isError: queryKelas.isError,
    error: queryKelas.error,

    refetch: queryKelas.refetch,

    buatKelas: mutationBuat.mutateAsync,
    isCreating: mutationBuat.isPending,

    editKelas: mutationEdit.mutateAsync,
    isUpdating: mutationEdit.isPending,
  };
};

export default useKelasGuru;
