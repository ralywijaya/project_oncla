import { useQuery } from "@tanstack/react-query";
import api from "../api";

// ==========================================
// GLOBAL QUERY KEY SEMUA MATERI GURU
// ==========================================

export const semuaMateriGuruKeys = {
  all: ["semua-materi-guru"],
};

// ==========================================
// 1. FUNGSI AMBIL DATA MATERI GURU
// ==========================================

const ambilSemuaMateriGuru = async () => {
  const response = await api.get("/SemuaMateriGuru");
  const dataMateri = response?.data?.data;

  if (!Array.isArray(dataMateri)) {
    throw new Error("Format data materi dari server tidak valid.");
  }

  return dataMateri;
};

// ==========================================
// 2. CUSTOM HOOK SEMUA MATERI GURU
// ==========================================

export const useSemuaMateriGuru = () => {
  const queryMateri = useQuery({
    queryKey: semuaMateriGuruKeys.all,
    queryFn: ambilSemuaMateriGuru,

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
    queryMateri.error?.response?.data?.message ||
    queryMateri.error?.message ||
    "Gagal memuat data materi guru.";

  return {
    semuaMateri: queryMateri.data ?? [],

    isLoading: queryMateri.isLoading,
    isFetching: queryMateri.isFetching,
    isError: queryMateri.isError,
    error: queryMateri.error,
    pesanError,

    refetch: queryMateri.refetch,
  };
};

export default useSemuaMateriGuru;
