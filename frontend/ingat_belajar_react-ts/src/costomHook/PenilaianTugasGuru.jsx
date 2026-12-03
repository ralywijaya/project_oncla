import api from "../api";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { tugasKeys } from "./TugasGuru";

// ==========================================
// QUERY KEY
// ==========================================

export const penilaianKeys = {
  detail: (id_tugas, id_kelas) => [
    "penilaian-tugas",
    id_tugas,
    id_kelas,
  ],
  chat: (id_tugas, id_kelas) => [
    "chat-tugas",
    id_tugas,
    id_kelas,
  ],
};

// ==========================================
// 1. AMBIL DAFTAR PENILAIAN MURID DI KELAS
// ==========================================

export const useAmbilPenilaianTugas = (id_tugas, id_kelas) => {
  return useQuery({
    queryKey: penilaianKeys.detail(id_tugas, id_kelas),
    enabled: Boolean(id_tugas && id_kelas),

    queryFn: async () => {
      const response = await api.get(
        `/TugasGuru/Penilaian/${id_tugas}`,
        {
          params: { id_kelas },
        }
      );

      return response.data;
    },
  });
};

// ==========================================
// 2. SIMPAN / UPDATE NILAI & UMPAN BALIK
// ==========================================

export const useSimpanPenilaian = (id_tugas, id_kelas) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id_pengumpulan, data }) => {
      const response = await api.post(
        `/TugasGuru/Penilaian/${id_pengumpulan}`,
        data
      );

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: penilaianKeys.detail(id_tugas, id_kelas),
      });

      queryClient.invalidateQueries({
        queryKey: tugasKeys.byKelas(id_kelas),
      });
    },
  });
};

// ==========================================
// 3. AMBIL CHAT DISKUSI GRUP TUGAS PER KELAS
// ==========================================

export const useAmbilChatTugas = (id_tugas, id_kelas) => {
  return useQuery({
    queryKey: penilaianKeys.chat(id_tugas, id_kelas),
    enabled: Boolean(id_tugas),
    refetchInterval: 3000, // Auto-refresh setiap 3 detik tanpa reload manual
    staleTime: 0,

    queryFn: async () => {
      const response = await api.get(
        `/TugasGuru/Chat/${id_tugas}`,
        {
          params: id_kelas ? { id_kelas } : undefined,
        }
      );

      return response.data;
    },
  });
};

// ==========================================
// 4. KIRIM & REPLY PESAN CHAT GURU
// ==========================================

export const useKirimPesanTugas = (id_tugas, id_kelas) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ isi_pesan, reply = null }) => {
      const response = await api.post(
        `/TugasGuru/Chat/${id_tugas}`,
        {
          isi_pesan,
          id_kelas,
          reply,
        }
      );

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: penilaianKeys.chat(id_tugas, id_kelas),
      });
    },
  });
};

// ==========================================
// 5. HAPUS PESAN CHAT TUGAS
// ==========================================

export const useHapusPesanTugas = (id_tugas, id_kelas) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id_pesan) => {
      const response = await api.delete(
        `/TugasGuru/Chat/${id_tugas}/${id_pesan}`
      );

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: penilaianKeys.chat(id_tugas, id_kelas),
      });
    },
  });
};