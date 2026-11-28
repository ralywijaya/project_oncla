import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import api from "../api";

export const muridKelasKeys = {
  all: ["murid-kelas"],
  detail: (id_kelas) => ["murid-kelas", id_kelas],
};

// ==========================================
// 1. AMBIL MURID KELAS
// ==========================================

const ambilMuridKelas = async (id_kelas) => {
  const response = await api.get(`/KelasGuru/${id_kelas}/Murid`);
  return response.data.data;
};

// ==========================================
// 2. HAPUS MURID DARI KELAS
// ==========================================

const hapusMuridKelas = async ({ id_kelas, id_anggota }) => {
  const response = await api.delete(
    `/KelasGuru/${id_kelas}/Murid/${id_anggota}`
  );
  return response.data;
};

// ==========================================
// 3. CUSTOM HOOK
// ==========================================

const useMuridKelas = (id_kelas) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: muridKelasKeys.detail(id_kelas),
    queryFn: () => ambilMuridKelas(id_kelas),
    enabled: Boolean(id_kelas),
    staleTime: 1000 * 60 * 5,
  });

  const mutationHapus = useMutation({
    mutationFn: (id_anggota) => hapusMuridKelas({ id_kelas, id_anggota }),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: muridKelasKeys.detail(id_kelas),
      });

      queryClient.invalidateQueries({
        queryKey: ["kelas-guru"],
      });
    },
  });

  return {
    murid: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,

    hapusMurid: mutationHapus.mutateAsync,
    isDeleting: mutationHapus.isPending,
  };
};

export default useMuridKelas;