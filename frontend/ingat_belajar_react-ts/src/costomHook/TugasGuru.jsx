import api from "../api";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

// ==========================================
// QUERY KEY
// ==========================================

export const tugasKeys = {
  all: ["tugas-guru"],
  byKelas: (id_kelas) => ["tugas-guru", id_kelas],
};

// ==========================================
// 1. AMBIL TUGAS BERDASARKAN KELAS
// ==========================================

export const useAmbilTugas = (id_kelas) => {
  return useQuery({
    queryKey: tugasKeys.byKelas(id_kelas),
    enabled: Boolean(id_kelas),

    queryFn: async () => {
      const response = await api.get("/TugasGuru", {
        params: { id_kelas },
      });

      return response.data;
    },
  });
};

// ==========================================
// 2. BUAT TUGAS
// ==========================================

export const useBuatTugas = (id_kelas) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data) => {
      const response = await api.post(
        "/TugasGuru/BuatTugas",
        data
      );

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: tugasKeys.byKelas(id_kelas),
      });
    },
  });
};

// ==========================================
// 3. EDIT TUGAS
// ==========================================

export const useEditTugas = (id_kelas) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id_tugas, data }) => {
      const response = await api.put(
        `/TugasGuru/EditTugas/${id_tugas}`,
        data
      );

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: tugasKeys.byKelas(id_kelas),
      });
    },
  });
};

// ==========================================
// 4. HAPUS TUGAS SESUAI KELAS
// ==========================================

export const useHapusTugas = (id_kelas) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id_tugas) => {
      const response = await api.delete(
        `/TugasGuru/HapusTugas/${id_tugas}`,
        {
          params: { id_kelas },
        }
      );

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: tugasKeys.byKelas(id_kelas),
      });
    },
  });
};