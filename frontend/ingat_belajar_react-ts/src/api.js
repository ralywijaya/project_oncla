
import axios from "axios";
import { jwtDecode } from "jwt-decode";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Endpoint yang tidak membutuhkan token
const publicEndpoints = [
  "/tambahUser",
  "/Login",
];

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    // Cek apakah endpoint termasuk endpoint publik
    const isPublicEndpoint = publicEndpoints.some((endpoint) =>
      config.url?.includes(endpoint)
    );

    // Request publik tidak perlu memeriksa token
    if (isPublicEndpoint) {
      return config;
    }

    if (!token) {
      return config;
    }

    try {
      const decoded = jwtDecode(token);
      const sekarang = Date.now() / 1000;

      // Cek token expired
      if (decoded.exp && decoded.exp < sekarang) {
        localStorage.removeItem("token");

        return Promise.reject(
          new axios.CanceledError("Token sudah expired")
        );
      }

      config.headers.Authorization = `Bearer ${token}`;

      return config;
    } catch (error) {
      if (axios.isCancel(error)) {
        return Promise.reject(error);
      }

      localStorage.removeItem("token");

      return Promise.reject(error);
    }
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
    }

    return Promise.reject(error);
  }
);

export default api;
