import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true, // Wajib agar cookie otomatis dikirim & disimpan browser
});

// Response Interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes("/Login");

    // Jika sesi cookie habis / tidak valid di halaman terproteksi
    if (error.response?.status === 401 && !isLoginRequest) {
      if (window.location.pathname !== "/Login") {
        window.location.href = "/Login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
