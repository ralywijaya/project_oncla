import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api";
import { simpanTugasService } from "../config/uploadService";

export const tugasKelasKeys = {
  all: ["tugas-kelas"],
  detail: (id_kelas) => ["tugas-kelas", id_kelas],
};

const ambilTugasKelas = async (id_kelas) => {
  const response = await api.get(
    `/KelasGuru/${encodeURIComponent(id_kelas)}/Tugas`
  );
  return response.data.data;
};

const buatTugas = async ({ id_kelas, data }) => {
  if (data instanceof FormData) {
    const response = await api.post(
      `/KelasGuru/${encodeURIComponent(id_kelas)}/Tugas`,
      data,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
  }

  const { file_tugas = [], ...payloadTeks } = data;

  return simpanTugasService(
    `/KelasGuru/${encodeURIComponent(id_kelas)}/Tugas`,
    "post",
    payloadTeks,
    file_tugas
  );
};

const editTugas = async ({ id_tugas, data }) => {
  if (data instanceof FormData) {
    const response = await api.put(
      `/Tugas/${encodeURIComponent(id_tugas)}`,
      data,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
  }

  const { file_tugas = [], ...payloadTeks } = data;

  return simpanTugasService(
    `/Tugas/${encodeURIComponent(id_tugas)}`,
    "put",
    payloadTeks,
    file_tugas
  );
};

const hapusTugas = async (id_tugas) => {
  const response = await api.delete(
    `/Tugas/${encodeURIComponent(id_tugas)}`
  );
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
        queryKey: tugasKelasKeys.detail(variables?.id_kelas || id_kelas),
      });
      queryClient.invalidateQueries({
        queryKey: ["semua-tugas-guru"],
      });
    },
  });

  const mutationEdit = useMutation({
    mutationFn: editTugas,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: tugasKelasKeys.detail(id_kelas),
      });
      queryClient.invalidateQueries({
        queryKey: ["semua-tugas-guru"],
      });
    },
  });

  const mutationHapus = useMutation({
    mutationFn: hapusTugas,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: tugasKelasKeys.detail(id_kelas),
      });
      queryClient.invalidateQueries({
        queryKey: ["semua-tugas-guru"],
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