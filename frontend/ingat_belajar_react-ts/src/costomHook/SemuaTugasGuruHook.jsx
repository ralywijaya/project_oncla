import { useQuery } from "@tanstack/react-query";
import api from "../api";

// ==========================================
// GLOBAL QUERY KEY SEMUA TUGAS GURU
// ==========================================

export const semuaTugasGuruKeys = {
  all: ["semua-tugas-guru"],
  byStatus: (status) => ["semua-tugas-guru", status || "SEMUA"],
};

// ==========================================
// 1. FUNGSI AMBIL DATA TUGAS GURU
// ==========================================

const ambilSemuaTugasGuru = async (status) => {
  const params = {};

  if (status && typeof status === "string" && status.trim()) {
    params.status = status.trim().toUpperCase();
  }

  const response = await api.get("/SemuaTugasGuru", { params });
  const dataTugas = response?.data?.data;

  if (!Array.isArray(dataTugas)) {
    throw new Error("Format data tugas dari server tidak valid.");
  }

  return dataTugas;
};

// ==========================================
// 2. CUSTOM HOOK SEMUA TUGAS GURU
// ==========================================

export const useSemuaTugasGuru = (status = "") => {
  const queryTugas = useQuery({
    queryKey: semuaTugasGuruKeys.byStatus(status),
    queryFn: () => ambilSemuaTugasGuru(status),

    staleTime: 1000 * 60 * 3,
    gcTime: 1000 * 60 * 30,

    refetchOnWindowFocus: false,

    retry: (failureCount, error) => {
      const httpStatus = error?.response?.status;
      if (httpStatus && httpStatus >= 400 && httpStatus < 500) {
        return false;
      }
      return failureCount < 2;
    },
  });

  const pesanError =
    queryTugas.error?.response?.data?.message ||
    queryTugas.error?.message ||
    "Gagal memuat data tugas guru.";

  return {
    semuaTugas: queryTugas.data ?? [],

    isLoading: queryTugas.isLoading,
    isFetching: queryTugas.isFetching,
    isError: queryTugas.isError,
    error: queryTugas.error,
    pesanError,

    refetch: queryTugas.refetch,
  };
};

export default useSemuaTugasGuru;
