
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api";

export const tugasKelasKeys = {
  all: ["tugas-kelas"],
  detail: (id_kelas) => ["tugas-kelas", id_kelas],
};

const ambilTugasKelas = async (id_kelas) => {
  const response = await api.get(`/KelasGuru/${id_kelas}/Tugas`);
  return response.data.data;
};

const buatTugas = async ({ id_kelas, data }) => {
  const response = await api.post(
    `/KelasGuru/${id_kelas}/Tugas`,
    data
  );
  return response.data;
};

const editTugas = async ({ id_tugas, data }) => {
  const response = await api.put(`/Tugas/${id_tugas}`, data);
  return response.data;
};

const hapusTugas = async (id_tugas) => {
  const response = await api.delete(`/Tugas/${id_tugas}`);
  return response.data;
};

const useTugasKelas = (id_kelas) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: tugasKelasKeys.detail(id_kelas),
    queryFn: () => ambilTugasKelas(id_kelas),
    enabled: Boolean(id_kelas),
    staleTime: 1000 * 60 * 5,
  });

  const mutationBuat = useMutation({
    mutationFn: buatTugas,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: tugasKelasKeys.detail(variables.id_kelas),
      });
    },
  });

  const mutationEdit = useMutation({
    mutationFn: editTugas,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: tugasKelasKeys.detail(id_kelas),
      });
    },
  });

  const mutationHapus = useMutation({
    mutationFn: hapusTugas,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: tugasKelasKeys.detail(id_kelas),
      });
    },
  });

  return {
    tugas: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,

    buatTugas: mutationBuat.mutateAsync,
    isCreating: mutationBuat.isPending,

    editTugas: mutationEdit.mutateAsync,
    isUpdating: mutationEdit.isPending,

    hapusTugas: mutationHapus.mutateAsync,
    isDeleting: mutationHapus.isPending,
  };
};

export default useTugasKelas;

