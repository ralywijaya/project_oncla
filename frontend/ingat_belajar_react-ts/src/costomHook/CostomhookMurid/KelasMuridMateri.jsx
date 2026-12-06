import { useQuery } from "@tanstack/react-query";
import api from "../../api";

// ==========================================
// GLOBAL QUERY KEY MATERI MURID
// ==========================================

export const materiMuridKeys = {
  all: ["materi-murid"],
  kelas: (id_kelas) => ["materi-murid", "kelas", id_kelas],
  semua: ["materi-murid", "semua"],
};

// ==========================================
// FUNGSI API
// ==========================================

const ambilMateriKelasMurid = async (id_kelas) => {
  const response = await api.get(`/MateriMurid/Kelas/${id_kelas}`);
  return response.data.data;
};

const ambilSemuaMateriMurid = async () => {
  const response = await api.get("/MateriMurid/Semua");
  return response.data.data;
};

// ==========================================
// 1. HOOK MATERI BERDASARKAN KELAS
// ==========================================

export const useMateriKelasMurid = (id_kelas) => {
  const query = useQuery({
    queryKey: materiMuridKeys.kelas(id_kelas),
    queryFn: () => ambilMateriKelasMurid(id_kelas),
    enabled: Boolean(id_kelas),
    staleTime: 1000 * 60 * 5,
  });

  return {
    materi: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

// ==========================================
// 2. HOOK SEMUA MATERI DARI SELURUH KELAS
// ==========================================

export const useSemuaMateriMurid = () => {
  const query = useQuery({
    queryKey: materiMuridKeys.semua,
    queryFn: ambilSemuaMateriMurid,
    staleTime: 1000 * 60 * 5,
  });

  return {
    semuaMateri: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
