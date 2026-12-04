import api from "../api";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

// ==========================================
// QUERY KEY
// ==========================================

export const profileKeys = {
  detail: ["profile-guru"],
};

// ==========================================
// 1. AMBIL PROFIL GURU
// ==========================================

export const useAmbilProfile = () => {
  return useQuery({
    queryKey: profileKeys.detail,

    queryFn: async () => {
      const response = await api.get("/Profile");
      return response.data;
    },
  });
};

// ==========================================
// 2. EDIT PROFIL GURU
// ==========================================

export const useEditProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data) => {
      const isFormData = data instanceof FormData;
      const response = await api.put(
        "/Profile/EditProfile",
        data,
        isFormData
          ? { headers: { "Content-Type": "multipart/form-data" } }
          : undefined
      );
      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: profileKeys.detail,
      });
    },
  });
};

// ==========================================
// 3. GANTI EMAIL
// ==========================================

export const useGantiEmail = () => {
  return useMutation({
    mutationFn: async (data) => {
      const response = await api.put("/Profile/GantiEmail", data);
      return response.data;
    },
  });
};

// ==========================================
// 4. GANTI PASSWORD
// ==========================================

export const useGantiPassword = () => {
  return useMutation({
    mutationFn: async (data) => {
      const response = await api.put("/Profile/GantiPassword", data);
      return response.data;
    },
  });
};

// ==========================================
// 5. LUPA PASSWORD (KIRIM EMAIL)
// ==========================================

export const useLupaPassword = () => {
  return useMutation({
    mutationFn: async (data) => {
      const response = await api.post("/Profile/LupaPassword", data);
      return response.data;
    },
  });
};

// ==========================================
// 6. RESET PASSWORD DARI TOKEN EMAIL
// ==========================================

export const useResetPasswordToken = () => {
  return useMutation({
    mutationFn: async (data) => {
      const response = await api.post("/Profile/ResetPassword", data);
      return response.data;
    },
  });
};