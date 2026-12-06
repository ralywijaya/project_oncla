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
      const response = await api.put("/Profile/EditProfile", data);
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
// 5. LUPA PASSWORD (KIRIM KODE OTP KE EMAIL)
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
// 6. VERIFIKASI KODE OTP LUPA PASSWORD
// ==========================================

export const useVerifikasiOtp = () => {
  return useMutation({
    mutationFn: async (data) => {
      const response = await api.post("/Profile/VerifikasiOtp", data);
      return response.data;
    },
  });
};

// ==========================================
// 7. RESET PASSWORD DARI TOKEN OTP
// ==========================================

export const useResetPasswordToken = () => {
  return useMutation({
    mutationFn: async (data) => {
      const response = await api.post("/Profile/ResetPassword", data);
      return response.data;
    },
  });
};