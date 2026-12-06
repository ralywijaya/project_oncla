import { useQuery } from "@tanstack/react-query";
import api from "../api";

// ==========================================
// GLOBAL QUERY KEY DETAIL PENGGUNA
// ==========================================

export const detailPenggunaKeys = {
  all: ["detail-pengguna"],
  detail: (id_pengguna) => ["detail-pengguna", id_pengguna],
};

// ==========================================
// 1. FUNGSI AMBIL DATA PENGGUNA
// ==========================================

const ambilDetailPengguna = async (id_pengguna) => {
  if (!id_pengguna || typeof id_pengguna !== "string" || !id_pengguna.trim()) {
    throw new Error("ID pengguna tidak valid.");
  }

  const response = await api.get(`/DetailPengguna/${id_pengguna.trim()}`);
  return response.data.data;
};

// ==========================================
// 2. CUSTOM HOOK DETAIL PENGGUNA (TAMPIL DATA)
// ==========================================

export const useDetailPengguna = (id_pengguna) => {
  const queryPengguna = useQuery({
    queryKey: detailPenggunaKeys.detail(id_pengguna),
    queryFn: () => ambilDetailPengguna(id_pengguna),

    // Hanya jalankan request saat id_pengguna tersedia
    enabled: Boolean(id_pengguna),

    // Data dianggap fresh selama 5 menit
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,

    refetchOnWindowFocus: false,

    // Jangan ulangi request otomatis jika error validasi/not found (4xx)
    retry: (failureCount, error) => {
      const status = error?.response?.status;
      if (status && status >= 400 && status < 500) {
        return false;
      }
      return failureCount < 2;
    },
  });

  const pesanError =
    queryPengguna.error?.response?.data?.message ||
    queryPengguna.error?.message ||
    "Gagal memuat data pengguna.";

  return {
    pengguna: queryPengguna.data ?? null,

    isLoading: queryPengguna.isLoading,
    isFetching: queryPengguna.isFetching,
    isError: queryPengguna.isError,
    error: queryPengguna.error,
    pesanError,

    refetch: queryPengguna.refetch,
  };
};

export default useDetailPengguna;
