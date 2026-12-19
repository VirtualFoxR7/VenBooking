// Resumen: Pantalla de reservaciones del posadero delegando cada reporte y su visor ampliado a InnkeeperReservationReportCard.
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as SecureStore from "expo-secure-store";
import { InnkeeperReservationReportCard } from "@/components/reservation-report-card";
import { Colors } from "@/constants/colors";
import { AdminStyles, FormStyles } from "@/constants/global-styles";
import { SPACING } from "@/constants/theme";
import api from "@/services/axios";
import { ReservationItem, ReservationStatus } from "@/types/reservation";

const SUPABASE_BUCKET =
  process.env.EXPO_PUBLIC_SUPABASE_BUCKET || "VenMedia";

function resolveReceiptUri(receiptPath: string | null | undefined): string | null {
  if (!receiptPath || typeof receiptPath !== "string") return null;
  const trimmed = receiptPath.trim();
  if (!trimmed) return null;

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const cleanPath = trimmed.replace(/^\/+/, "");
  const supaBase = String(process.env.EXPO_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
  if (supaBase) {
    return `${supaBase}/storage/v1/object/public/${SUPABASE_BUCKET}/${encodeURI(cleanPath)}`;
  }

  const baseUrl = String(api.defaults.baseURL || "").replace(/\/api\/?$/, "");
  if (baseUrl) {
    return `${baseUrl}/storage/v1/object/public/${SUPABASE_BUCKET}/${encodeURI(cleanPath)}`;
  }

  return null;
}

export default function InnkeeperReservationsScreen() {
  const [reservations, setReservations] = useState<ReservationItem[]>([]);
  const [receiptUrls, setReceiptUrls] = useState<Record<number, string>>({});
  const [failedReceipts, setFailedReceipts] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<"ALL" | ReservationStatus>("Pending");

  const hydrateReceiptUrls = useCallback(async (items: ReservationItem[]) => {
    const withReceipts = items.filter((item) => Boolean(item.receipt_path));
    if (withReceipts.length === 0) {
      setReceiptUrls({});
      return;
    }

    const entries = await Promise.all(
      withReceipts.map(async (item) => {
        const fallback = resolveReceiptUri(item.receipt_path);
        try {
          const mediaRes = await api.get(`/media/payments/${item.id}`);
          const publicUrl = mediaRes.data?.data?.public_url;
          if (publicUrl && typeof publicUrl === "string") {
            return [item.id, publicUrl] as const;
          }
        } catch {
          return fallback ? ([item.id, fallback] as const) : null;
        }
        return fallback ? ([item.id, fallback] as const) : null;
      })
    );

    const nextMap: Record<number, string> = {};
    entries.forEach((entry) => {
      if (entry) {
        nextMap[entry[0]] = entry[1];
      }
    });
    setReceiptUrls(nextMap);
    setFailedReceipts({});
  }, []);

  const loadReservations = useCallback(
    async (isPullToRefresh = false) => {
      if (isPullToRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const [rawSession, storedToken] = await Promise.all([
          SecureStore.getItemAsync("userSession"),
          SecureStore.getItemAsync("userToken"),
        ]);

        if (!rawSession && !storedToken) {
          setReservations([]);
          setReceiptUrls({});
          return;
        }

        let ownerId: number | null = null;
        if (rawSession) {
          const session = JSON.parse(rawSession);
          const currentUser = session?.user || session;
          const resolvedId =
            currentUser?.id ?? currentUser?.user_id ?? currentUser?.userId;
          if (resolvedId) {
            ownerId = Number(resolvedId);
          }
        }

        let rawReservations: ReservationItem[] = [];
        try {
          const resResponse = await api.get("/reservations", {
            params: ownerId ? { owner_id: ownerId } : undefined,
          });
          rawReservations = Array.isArray(resResponse.data?.data)
            ? resResponse.data.data
            : Array.isArray(resResponse.data)
              ? resResponse.data
              : [];
        } catch (resError: any) {
          if (resError?.response?.status === 404) {
            rawReservations = [];
          } else {
            throw resError;
          }
        }

        const [innsResponse, roomsResponse, vehiclesResponse] = await Promise.all([
          api.get("/inns").catch(() => ({ data: [] })),
          api.get("/rooms").catch(() => ({ data: [] })),
          api.get("/vehicles").catch(() => ({ data: [] })),
        ]);

        const innsList: any[] = Array.isArray(innsResponse.data?.data)
          ? innsResponse.data.data
          : Array.isArray(innsResponse.data)
            ? innsResponse.data
            : [];

        const roomsList: any[] = Array.isArray(roomsResponse.data?.data)
          ? roomsResponse.data.data
          : Array.isArray(roomsResponse.data)
            ? roomsResponse.data
            : [];

        const vehiclesList: any[] = Array.isArray(vehiclesResponse.data?.data)
          ? vehiclesResponse.data.data
          : Array.isArray(vehiclesResponse.data)
            ? vehiclesResponse.data
            : [];

        const ownedInnIds = new Set<number>(
          ownerId
            ? innsList
                .filter((inn) => Number(inn.user_id) === ownerId)
                .map((inn) => Number(inn.id))
            : []
        );

        const ownedRoomIds = new Set<number>(
          roomsList
            .filter(
              (room) =>
                ownedInnIds.has(Number(room.inn_id)) ||
                (ownerId && Number(room.user_id) === ownerId)
            )
            .map((room) => Number(room.id))
        );

        const ownedVehicleIds = new Set<number>(
          vehiclesList
            .filter(
              (veh) =>
                ownedInnIds.has(Number(veh.inn_id)) ||
                (ownerId && Number(veh.user_id) === ownerId)
            )
            .map((veh) => Number(veh.id))
        );

        const filteredForOwner =
          ownedInnIds.size > 0 || ownedRoomIds.size > 0 || ownedVehicleIds.size > 0
            ? rawReservations.filter((item) => {
                if (item.reservation_type === "inn" && item.inn_id) {
                  return ownedInnIds.has(Number(item.inn_id));
                }
                if (item.reservation_type === "room" && item.room_id) {
                  return ownedRoomIds.has(Number(item.room_id));
                }
                if (item.reservation_type === "vehicle" && item.vehicle_id) {
                  return ownedVehicleIds.has(Number(item.vehicle_id));
                }
                return false;
              })
            : rawReservations;

        setReservations(filteredForOwner);
        await hydrateReceiptUrls(filteredForOwner);
      } catch (error: any) {
        console.error("Error cargando reservas del posadero:", error);
        const msg =
          error?.response?.data?.message ||
          "No se pudieron cargar las reservaciones";
        Alert.alert("Error", msg);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [hydrateReceiptUrls]
  );

  useEffect(() => {
    loadReservations(false);
  }, [loadReservations]);

  const handleChangeStatus = (
    reservation: ReservationItem,
    nextStatus: "Confirmed" | "Cancelled"
  ) => {
    if (updatingId === reservation.id) return;

    const isConfirm = nextStatus === "Confirmed";
    Alert.alert(
      isConfirm ? "Confirmar reservación" : "Cancelar reservación",
      isConfirm
        ? `¿Confirmas que el pago de la reserva #${reservation.id} fue verificado?`
        : `¿Deseas cancelar la reserva #${reservation.id}?`,
      [
        { text: "Volver", style: "cancel" },
        {
          text: isConfirm ? "Aprobar pago" : "Rechazar / Cancelar",
          style: isConfirm ? "default" : "destructive",
          onPress: async () => {
            setUpdatingId(reservation.id);
            try {
              const response = await api.patch(
                `/reservations/${reservation.id}/status`,
                { status: nextStatus }
              );

              if (
                response.data?.success ||
                response.status === 200 ||
                response.status === 204
              ) {
                setReservations((prev) =>
                  prev.map((item) =>
                    item.id === reservation.id
                      ? { ...item, status: nextStatus }
                      : item
                  )
                );
                Alert.alert(
                  "Listo",
                  isConfirm
                    ? "Reservación marcada como Confirmed."
                    : "Reservación marcada como Cancelled."
                );
              } else {
                Alert.alert(
                  "Aviso",
                  response.data?.message ||
                    "No se pudo actualizar el estado de la reserva."
                );
              }
            } catch (error: any) {
              console.error("Error actualizando estado de reserva:", error);
              const msg =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                "Ocurrió un error al actualizar la reservación.";
              Alert.alert("Error", msg);
            } finally {
              setUpdatingId(null);
            }
          },
        },
      ]
    );
  };

  const handleReceiptError = useCallback((reservationId: number) => {
    setFailedReceipts((prev) => ({ ...prev, [reservationId]: true }));
  }, []);

  const visibleReservations =
    filterStatus === "ALL"
      ? reservations
      : reservations.filter((item) => item.status === filterStatus);

  if (loading) {
    return (
      <View style={AdminStyles.loadingScreen}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={[FormStyles.keyboardAvoid, FormStyles.screenBody]}
      contentContainerStyle={{ paddingBottom: SPACING.xl * 4 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => loadReservations(true)}
          tintColor={Colors.primary}
          colors={[Colors.primary]}
        />
      }
    >
      <Text style={FormStyles.title}>Reservaciones del Posadero</Text>

      <View style={FormStyles.roleRow}>
        {(["Pending", "Confirmed", "Cancelled", "ALL"] as const).map((tab) => {
          const active = filterStatus === tab;
          const label =
            tab === "ALL"
              ? "Todas"
              : tab === "Pending"
                ? "Pendientes"
                : tab === "Confirmed"
                  ? "Confirmadas"
                  : "Canceladas";
          return (
            <TouchableOpacity
              key={tab}
              style={active ? FormStyles.roleOptionActive : FormStyles.roleOption}
              onPress={() => setFilterStatus(tab)}
            >
              <Text
                style={
                  active
                    ? FormStyles.roleOptionTextActive
                    : FormStyles.roleOptionText
                }
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {visibleReservations.length === 0 ? (
        <View style={AdminStyles.reservationCard}>
          <Text style={AdminStyles.reservationMeta}>
            No hay reservaciones en este filtro.
          </Text>
        </View>
      ) : (
        visibleReservations.map((item) => (
          <InnkeeperReservationReportCard
            key={item.id}
            reservation={item}
            receiptUri={receiptUrls[item.id] || resolveReceiptUri(item.receipt_path)}
            hasLoadError={Boolean(failedReceipts[item.id])}
            isBusy={updatingId === item.id}
            onReceiptError={handleReceiptError}
            onApprove={(resItem) => handleChangeStatus(resItem, "Confirmed")}
            onCancel={(resItem) => handleChangeStatus(resItem, "Cancelled")}
          />
        ))
      )}
    </ScrollView>
  );
}