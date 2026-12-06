import { useQuery } from "@tanstack/react-query";
import api from "../../api";

// ==========================================
// GLOBAL QUERY KEY DASHBOARD MURID
// ==========================================

export const dashboardMuridKeys = {
  all: ["dashboard-murid"],
};

// ==========================================
// FUNGSI API
// ==========================================

const ambilDashboardMurid = async () => {
  const response = await api.get("/DashboardMurid");
  return response.data.data;
};

// ==========================================
// HOOK DASHBOARD UTAMA MURID
// ==========================================

export const useDashboardMurid = () => {
  const query = useQuery({
    queryKey: dashboardMuridKeys.all,
    queryFn: ambilDashboardMurid,
    staleTime: 1000 * 60 * 2,
  });

  return {
    dashboard: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

export default useDashboardMurid;
