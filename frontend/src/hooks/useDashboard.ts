import { useEffect, useState } from "react";
import { message } from "antd";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { dashboardService, type DashboardResponse } from "@/services/dashboardService";

export const useDashboard = () => {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getDashboard();
      setData(res);
    } catch (err) {
      message.error(getErrorMessage(err, "Không thể tải dữ liệu thống kê"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return { data, loading, refetch: fetchDashboard };
};