import api from "../api";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

// ==========================================
// QUERY KEY
// ==========================================

export const materiKeys = {
  all: ["materi-guru"],
  byKelas: (id_kelas) => ["materi-guru", id_kelas],
};

// ==========================================
// 1. AMBIL MATERI BERDASARKAN ID_KELAS
// ==========================================

export const useAmbilMateri = (id_kelas) => {
  return useQuery({
    queryKey: materiKeys.byKelas(id_kelas),
    enabled: Boolean(id_kelas),

    queryFn: async () => {
      const response = await api.get(`/MateriGuru/${id_kelas}`);

      return response.data;
    },
  });
};

// ==========================================
// 2. BUAT MATERI BARU
// ==========================================

export const useBuatMateri = (id_kelas) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data) => {
      const response = await api.post(
        `/MateriGuru/BuatMateri/${id_kelas}`,
        data
      );

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: materiKeys.byKelas(id_kelas),
      });
    },
  });
};

// ==========================================
// 3. EDIT MATERI
// ==========================================

export const useEditMateri = (id_kelas) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id_materi, data }) => {
      const response = await api.put(
        `/MateriGuru/EditMateri/${id_kelas}/${id_materi}`,
        data
      );

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: materiKeys.byKelas(id_kelas),
      });
    },
  });
};

// ==========================================
// 4. HAPUS MATERI
// ==========================================

export const useHapusMateri = (id_kelas) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id_materi) => {
      const response = await api.delete(
        `/MateriGuru/HapusMateri/${id_kelas}/${id_materi}`
      );

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: materiKeys.byKelas(id_kelas),
      });
    },
  });
};