import { useCallback, useState } from "react";
import api from "@/services/axios";

export type ResourceTypeFilter = "all" | "inn" | "room" | "vehicle";

export function useAdminQueries() {
  const [loading, setLoading] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);

  const runAdminFetch = useCallback(async (endpoint: string, errorMsg: string, params?: Record<string, unknown>) => {
    setLoading(true);
    setQueryError(null);
    try {
      const response = await api.get(endpoint, params ? { params } : undefined);
      return response.data?.data;
    } catch (error) {
      console.error(`${errorMsg}:`, error);
      setQueryError(errorMsg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchReservations = useCallback(
    (status?: string) =>
      runAdminFetch("/admin/reservations", "No se pudieron cargar las reservaciones.", status ? { status } : undefined),
    [runAdminFetch]
  );

  const fetchUsers = useCallback(
    (profileType?: string) =>
      runAdminFetch("/admin/users", "No se pudieron cargar los usuarios.", profileType ? { profileType } : undefined),
    [runAdminFetch]
  );

  const fetchUserResources = useCallback(
    async (userId: number, typeFilter: ResourceTypeFilter) => {
      const params: Record<string, string | number> = { userId };
      if (typeFilter !== "all") params.type = typeFilter;
      const payload = await runAdminFetch("/admin/resources", "No se pudieron cargar los bienes del usuario.", params);
      if (payload === null) return null;
      if (Array.isArray(payload)) return payload;
      if (payload && typeof payload === "object") {
        return [
          ...(Array.isArray(payload.inns) ? payload.inns : []),
          ...(Array.isArray(payload.rooms) ? payload.rooms : []),
          ...(Array.isArray(payload.vehicles) ? payload.vehicles : []),
        ];
      }
      return [];
    },
    [runAdminFetch]
  );

  const fetchAuditLogs = useCallback(
    () => runAdminFetch("/admin/audit-logs", "No se pudieron cargar los registros de auditoría."),
    [runAdminFetch]
  );

  return {
    loading,
    queryError,
    fetchReservations,
    fetchUsers,
    fetchUserResources,
    fetchAuditLogs,
  };
}