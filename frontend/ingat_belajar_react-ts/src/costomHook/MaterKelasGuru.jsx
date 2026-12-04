import api from "../api";
import { simpanMateriService } from "../config/uploadService";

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
      const response = await api.get(
        `/MateriGuru/${encodeURIComponent(id_kelas)}`
      );

      return response.data;
    },
  });
};

// ==========================================
// 2. BUAT MATERI BARU (MULTIPART SUPABASE)
// ==========================================

export const useBuatMateri = (id_kelas) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data) => {
      const { file_materi = null, file = null, ...payloadTeks } = data;

      return simpanMateriService(
        `/MateriGuru/BuatMateri/${encodeURIComponent(id_kelas)}`,
        "post",
        payloadTeks,
        file_materi || file
      );
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: materiKeys.byKelas(id_kelas),
      });
      queryClient.invalidateQueries({
        queryKey: ["semua-materi-guru"],
      });
    },
  });
};

// ==========================================
// 3. EDIT MATERI (MULTIPART SUPABASE)
// ==========================================

export const useEditMateri = (id_kelas) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id_materi, data }) => {
      const { file_materi = null, file = null, ...payloadTeks } = data;

      return simpanMateriService(
        `/MateriGuru/EditMateri/${encodeURIComponent(id_kelas)}/${encodeURIComponent(id_materi)}`,
        "put",
        payloadTeks,
        file_materi || file
      );
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: materiKeys.byKelas(id_kelas),
      });
      queryClient.invalidateQueries({
        queryKey: ["semua-materi-guru"],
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
        `/MateriGuru/HapusMateri/${encodeURIComponent(id_kelas)}/${encodeURIComponent(id_materi)}`
      );

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: materiKeys.byKelas(id_kelas),
      });
      queryClient.invalidateQueries({
        queryKey: ["semua-materi-guru"],
      });
    },
  });
};