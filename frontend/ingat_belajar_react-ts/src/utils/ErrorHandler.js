import axios from "axios";
import AppError from "../utils/AppError";

export function errorHandler(error){
  if (axios.isAxiosError(error)) {
    const message =
      error.response?.data?.message ||
      "Terjadi kesalahan pada server";

    const statusCode = error.response?.status || 500;

    return new AppError(message, statusCode);
  }

  if (error instanceof Error) {
    return new AppError(error.message);
  }

  return new AppError("Terjadi kesalahan yang tidak diketahui");
}