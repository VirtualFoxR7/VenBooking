// Resumen: Corrige el uso de RefreshControl en FlatList dentro de UserReservationsScreen para pasar tintColor y colors con tipado válido y mantener la migración a AdminStyles y FormStyles.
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
        const assetRef =
          item.reservation_type === "inn"
            ? `Posada #${item.inn_id}`
            : item.reservation_type === "room"
              ? `Habitación #${item.room_id}`
              : `Vehículo #${item.vehicle_id}`;

        return (
          <Pressable
            style={AdminStyles.reservationCard}
            onPress={() => handleOpenReservationRecord(item)}
          >
            <Text style={AdminStyles.reservationTitle}>
              Reserva #{item.id} — {assetRef}
            </Text>
            <Text style={AdminStyles.reservationMeta}>Estado: {item.status}</Text>
            <Text style={AdminStyles.reservationMeta}>
              Fechas: {item.start_date} a {item.end_date}
            </Text>
            <Text style={AdminStyles.reservationMeta}>
              Total: ${Number(item.total_amount || 0).toFixed(2)}
            </Text>
            <Text style={AdminStyles.calendarHint}>
              Abrir registro de reservación →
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