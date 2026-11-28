
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import api from "../api";

// export const penilaianKeys = {
//   all: ["penilaian-tugas"],
//   detail: (id_tugas) => ["penilaian-tugas", id_tugas],
// };

// const ambilPenilaianTugas = async (id_tugas) => {
//   const response = await api.get(`/Tugas/${id_tugas}/Penilaian`);
//   return response.data.data;
// };

// const simpanPenilaian = async ({ id_pengumpulan, data }) => {
//   const response = await api.post(
//     `/PengumpulanTugas/${id_pengumpulan}/Penilaian`,
//     data
//   );
//   return response.data;
// };

// const kirimPesan = async ({ id_pengumpulan, data }) => {
//   const response = await api.post(
//     `/PengumpulanTugas/${id_pengumpulan}/Pesan`,
//     data
//   );
//   return response.data;
// };

// const usePenilaianTugas = (id_tugas) => {
//   const queryClient = useQueryClient();

//   const query = useQuery({
//     queryKey: penilaianKeys.detail(id_tugas),
//     queryFn: () => ambilPenilaianTugas(id_tugas),
//     enabled: Boolean(id_tugas),
//     staleTime: 1000 * 60,
//   });

//   const mutationNilai = useMutation({
//     mutationFn: simpanPenilaian,
//     onSuccess: () => {
//       queryClient.invalidateQueries({
//         queryKey: penilaianKeys.detail(id_tugas),
//       });
//     },
//   });

//   const mutationPesan = useMutation({
//     mutationFn: kirimPesan,
//     onSuccess: () => {
//       queryClient.invalidateQueries({
//         queryKey: penilaianKeys.detail(id_tugas),
//       });
//     },
//   });

//   return {
//     data: query.data ?? [],
//     isLoading: query.isLoading,
//     isError: query.isError,
//     error: query.error,
//     refetch: query.refetch,

//     simpanPenilaian: mutationNilai.mutateAsync,
//     isSavingGrade: mutationNilai.isPending,

//     kirimPesan: mutationPesan.mutateAsync,
//     isSendingMessage: mutationPesan.isPending,
//   };
// };

// export default usePenilaianTugas;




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
// 3. AMBIL CHAT DISKUSI TUGAS PER KELAS
// ==========================================

export const useAmbilChatTugas = (id_tugas, id_kelas) => {
  return useQuery({
    queryKey: penilaianKeys.chat(id_tugas, id_kelas),
    enabled: Boolean(id_tugas && id_kelas),

    queryFn: async () => {
      const response = await api.get(
        `/TugasGuru/Chat/${id_tugas}`,
        {
          params: { id_kelas },
        }
      );

      return response.data;
    },
  });
};

// ==========================================
// 4. KIRIM BALASAN CHAT GURU
// ==========================================

export const useKirimPesanTugas = (id_tugas, id_kelas) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id_pengumpulan, isi_pesan }) => {
      const response = await api.post(
        `/TugasGuru/Chat/${id_pengumpulan}`,
        { isi_pesan }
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