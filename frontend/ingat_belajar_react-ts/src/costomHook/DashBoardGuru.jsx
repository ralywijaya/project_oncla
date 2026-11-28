import api from "../api";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

// ==========================================
// QUERY KEY
// ==========================================

export const dashboardGuruKeys = {
  all: ["dashboard-guru"],
};

export const kelasGuruKeys = {
  all: ["kelas-guru"],
};

// ==========================================
// 1. AMBIL DATA DASHBOARD GURU
// ==========================================

export const useAmbilDashboardGuru = (limit_aktivitas = 10) => {
  return useQuery({
    queryKey: [...dashboardGuruKeys.all, limit_aktivitas],

    queryFn: async () => {
      const response = await api.get("/DashboardGuru", {
        params: { limit_aktivitas },
      });

      return response.data;
    },

    // Otomatis refresh saat user kembali ke tab browser
    refetchOnWindowFocus: true,
    staleTime: 30 * 1000,
  });
};

// ==========================================
// 2. BUAT KELAS (AUTO UPDATE DASHBOARD)
// ==========================================

export const useBuatKelas = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data) => {
      const response = await api.post("/KelasGuru/BuatKelas", data);
      return response.data;
    },

    onSuccess: () => {
      // Langsung perbarui daftar kelas & dashboard guru tanpa reload manual
      queryClient.invalidateQueries({
        queryKey: kelasGuruKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: dashboardGuruKeys.all,
      });
    },
  });
};

// ==========================================
// 3. EDIT KELAS (AUTO UPDATE DASHBOARD)
// ==========================================

export const useEditKelas = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id_kelas, data }) => {
      const response = await api.put(`/KelasGuru/EditKelas/${id_kelas}`, data);
      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: kelasGuruKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: dashboardGuruKeys.all,
      });
    },
  });
};