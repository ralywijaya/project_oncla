import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import api from "../../api";

// ==========================================
// GLOBAL QUERY KEY KELAS DATA MURID (UNIK)
// ==========================================

export const kelasDataMuridKeys = {
  all: ["kelas-data-murid"],
  detail: (id_kelas) => ["kelas-data-murid", "detail", id_kelas],
  murid: (id_kelas) => ["kelas-data-murid", "murid", id_kelas],
};

// ==========================================
// FUNGSI API
// ==========================================

const ambilKelasDataMurid = async () => {
  const response = await api.get("/KelasDataMurid");
  return response.data.data;
};

const gabungKelasDataMurid = async (data) => {
  const response = await api.post("/KelasDataMurid/GabungKelas", data);
  return response.data;
};

const ambilDetailKelasDataMurid = async (id_kelas) => {
  const response = await api.get(`/KelasDataMurid/${id_kelas}`);
  return response.data.data;
};

const ambilMuridKelasDataMurid = async (id_kelas) => {
  const response = await api.get(`/KelasDataMurid/${id_kelas}/Murid`);
  return response.data.data;
};

// ==========================================
// 1. HOOK DAFTAR KELAS & GABUNG KELAS MURID
// ==========================================

const useKelasDataMurid = () => {
  const queryClient = useQueryClient();

  const queryKelas = useQuery({
    queryKey: kelasDataMuridKeys.all,
    queryFn: ambilKelasDataMurid,
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const mutationGabung = useMutation({
    mutationFn: gabungKelasDataMurid,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: kelasDataMuridKeys.all });
      queryClient.invalidateQueries({ queryKey: ["kelas-murid"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-murid"] });
      queryClient.invalidateQueries({ queryKey: ["materi-murid"] });
      queryClient.invalidateQueries({ queryKey: ["tugas-murid"] });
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

// ==========================================
// 2. HOOK DETAIL SATU KELAS
// ==========================================

export const useDetailKelasDataMurid = (id_kelas) => {
  const query = useQuery({
    queryKey: kelasDataMuridKeys.detail(id_kelas),
    queryFn: () => ambilDetailKelasDataMurid(id_kelas),
    enabled: Boolean(id_kelas),
    staleTime: 1000 * 60 * 5,
  });

  return {
    kelasAktif: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

// ==========================================
// 3. HOOK DAFTAR MURID DI DALAM KELAS
// ==========================================

export const useMuridKelasDataMurid = (id_kelas) => {
  const query = useQuery({
    queryKey: kelasDataMuridKeys.murid(id_kelas),
    queryFn: () => ambilMuridKelasDataMurid(id_kelas),
    enabled: Boolean(id_kelas),
    staleTime: 1000 * 60 * 5,
  });

  return {
    murid: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

export default useKelasDataMurid;