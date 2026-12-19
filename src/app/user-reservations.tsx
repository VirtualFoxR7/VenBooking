// Resumen: Actualiza UserReservationsScreen con formato legible de estados, fechas dd/mm/aaaa y etiquetas de bien ({tipo bien}: {nombre bien}) usando los datos disponibles en la reserva.
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { Colors } from "@/constants/colors";
import { AdminStyles, FormStyles } from "@/constants/global-styles";
import { SPACING } from "@/constants/theme";
import api from "@/services/axios";
import { ReservationItem } from "@/types/reservation";

const STATUS_LABELS: Record<string, string> = {
  Pending: "Pendiente",
  Confirmed: "Confirmada",
  Cancelled: "Cancelada",
};

function formatDateDdMmYyyy(rawDate: string | null | undefined): string {
  if (!rawDate) return "Sin fecha";
  const match = String(rawDate).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }
  return String(rawDate);
}

function formatAssetLabel(item: ReservationItem): string {
  const extended = item as ReservationItem & {
    brand?: string;
    model?: string;
    registration_plate?: string;
    type?: string;
  };

  if (item.reservation_type === "inn") {
    const assetName =
      item.inn_name?.trim() ||
      (item.inn_id ? `Posada #${item.inn_id}` : "Sin nombre");
    return `Posada: ${assetName}`;
  }

  if (item.reservation_type === "room") {
    const roomTitle = item.room_number?.trim()
      ? `Habitación ${item.room_number.trim()}`
      : extended.type?.trim() ||
        (item.room_id ? `Habitación #${item.room_id}` : "Sin nombre");
    return `Habitación: ${roomTitle}`;
  }

  const vehicleName =
    item.vehicle_label?.trim() ||
    [extended.brand, extended.model].filter(Boolean).join(" ").trim() ||
    extended.registration_plate?.trim() ||
    (item.vehicle_id ? `Vehículo #${item.vehicle_id}` : "Sin nombre");
  return `Vehículo: ${vehicleName}`;
}

export default function UserReservationsScreen() {
  const [reservations, setReservations] = useState<ReservationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadUserReservations = useCallback(async (isPullToRefresh = false) => {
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
        return;
      }

      let currentUserId: number | null = null;
      if (rawSession) {
        const parsed = JSON.parse(rawSession);
        const currentUser = parsed?.user || parsed;
        const rawId =
          currentUser?.id ?? currentUser?.user_id ?? currentUser?.userId;
        if (rawId !== undefined && rawId !== null && String(rawId).trim() !== "") {
          currentUserId = Number(rawId);
        }
      }

      let list: ReservationItem[] = [];
      try {
        const response = await api.get("/reservations", {
          params: currentUserId ? { user_id: currentUserId } : undefined,
        });

        list = Array.isArray(response.data?.data)
          ? response.data.data
          : Array.isArray(response.data)
            ? response.data
            : [];
      } catch (reqError: any) {
        if (reqError?.response?.status === 404) {
          list = [];
        } else {
          throw reqError;
        }
      }

      const ownReservations = currentUserId
        ? list.filter((item) => Number(item.user_id) === currentUserId)
        : list;

      setReservations(ownReservations);
    } catch (error: any) {
      console.error("Error cargando reservaciones del usuario:", error);
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "No se pudieron cargar las reservaciones";
      Alert.alert("Error", message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadUserReservations(false);
  }, [loadUserReservations]);

  const handleOpenReservationRecord = (item: ReservationItem) => {
    router.push({
      pathname: "/reservation-report",
      params: {
        reservationId: String(item.id),
        reservationSnapshot: JSON.stringify(item),
      },
    });
  };

  if (loading) {
    return (
      <View style={AdminStyles.loadingScreen}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <FlatList
      style={[FormStyles.keyboardAvoid, FormStyles.screenBody]}
      contentContainerStyle={{ paddingBottom: SPACING.xl * 4 }}
      data={reservations}
      keyExtractor={(item, idx) => `user-res-${item.id ?? idx}`}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => loadUserReservations(true)}
          tintColor={Colors.primary}
          colors={[Colors.primary]}
        />
      }
      ListHeaderComponent={
        <Text style={FormStyles.title}>Mis Reservaciones</Text>
      }
      ListEmptyComponent={
        <View style={AdminStyles.reservationCard}>
          <Text style={AdminStyles.reservationMeta}>
            Aún no tienes reservaciones registradas.
          </Text>
        </View>
      }
      renderItem={({ item }) => {
        const assetRef = formatAssetLabel(item);
        const statusLabel = STATUS_LABELS[item.status] || item.status;
        const formattedStart = formatDateDdMmYyyy(item.start_date);
        const formattedEnd = formatDateDdMmYyyy(item.end_date);

        return (
          <Pressable
            style={AdminStyles.reservationCard}
            onPress={() => handleOpenReservationRecord(item)}
          >
            <Text style={AdminStyles.reservationTitle}>
              Solicitud #{item.id} — {assetRef}
            </Text>
            <Text style={AdminStyles.reservationMeta}>Estado: {statusLabel}</Text>
            <Text style={AdminStyles.reservationMeta}>
              Fechas: {formattedStart} al {formattedEnd}
            </Text>
            <Text style={AdminStyles.reservationMeta}>
              Total a pagar: ${Number(item.total_amount || 0).toFixed(2)}
            </Text>
            <Text style={AdminStyles.calendarHint}>
              Abrir reporte de reservación →
            </Text>
          </Pressable>
        );
      }}
      ListFooterComponent={
        <TouchableOpacity
          style={FormStyles.cancelButton}
          onPress={() => router.back()}
        >
          <Text style={FormStyles.cancelButtonText}>Volver</Text>
        </TouchableOpacity>
      }
    />
  );
}