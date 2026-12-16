import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { Colors } from "@/constants/colors";
import { AdminStyles, FormStyles } from "@/constants/global-styles";
import { SPACING } from "@/constants/theme";
import api from "@/services/axios";
import { ElementRecord } from "@/types/element-listing";

interface OwnerElementsState {
  inns: ElementRecord[];
  rooms: ElementRecord[];
  vehicles: ElementRecord[];
}

export default function UserElementsScreen() {
  const [ownerId, setOwnerId] = useState<number | null>(null);
  const [elements, setElements] = useState<OwnerElementsState>({
    inns: [],
    rooms: [],
    vehicles: [],
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOwnerElements = useCallback(async (isPullToRefresh = false) => {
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
        setOwnerId(null);
        setElements({ inns: [], rooms: [], vehicles: [] });
        return;
      }

      let resolvedOwnerId: number | null = null;
      if (rawSession) {
        const parsed = JSON.parse(rawSession);
        const currentUser = parsed?.user || parsed;
        const rawId =
          currentUser?.id ?? currentUser?.user_id ?? currentUser?.userId;
        if (rawId !== undefined && rawId !== null && String(rawId).trim() !== "") {
          resolvedOwnerId = Number(rawId);
        }
      }

      setOwnerId(resolvedOwnerId);

      if (!resolvedOwnerId) {
        setElements({ inns: [], rooms: [], vehicles: [] });
        return;
      }

      const [innsRes, roomsRes, vehiclesRes] = await Promise.all([
        api.get("/inns"),
        api.get("/rooms"),
        api.get("/vehicles"),
      ]);

      const allInns: ElementRecord[] = Array.isArray(innsRes.data?.data)
        ? innsRes.data.data
        : Array.isArray(innsRes.data)
          ? innsRes.data
          : [];

      const allRooms: ElementRecord[] = Array.isArray(roomsRes.data?.data)
        ? roomsRes.data.data
        : Array.isArray(roomsRes.data)
          ? roomsRes.data
          : [];

      const allVehicles: ElementRecord[] = Array.isArray(vehiclesRes.data?.data)
        ? vehiclesRes.data.data
        : Array.isArray(vehiclesRes.data)
          ? vehiclesRes.data
          : [];

      const ownerInns = allInns.filter(
        (inn) => Number(inn.user_id) === resolvedOwnerId
      );
      const ownerInnIds = new Set<number>(
        ownerInns.map((inn) => Number(inn.id))
      );

      const ownerRooms = allRooms.filter((room) => {
        const belongsToOwnerDirectly =
          room.user_id !== undefined &&
          room.user_id !== null &&
          Number(room.user_id) === resolvedOwnerId;
        const belongsToOwnerInn =
          room.inn_id !== undefined &&
          room.inn_id !== null &&
          ownerInnIds.has(Number(room.inn_id));
        return belongsToOwnerDirectly || belongsToOwnerInn;
      });

      const ownerVehicles = allVehicles.filter((vehicle) => {
        const belongsToOwnerDirectly =
          vehicle.user_id !== undefined &&
          vehicle.user_id !== null &&
          Number(vehicle.user_id) === resolvedOwnerId;
        const belongsToOwnerInn =
          vehicle.inn_id !== undefined &&
          vehicle.inn_id !== null &&
          ownerInnIds.has(Number(vehicle.inn_id));
        return belongsToOwnerDirectly || belongsToOwnerInn;
      });

      setElements({
        inns: ownerInns,
        rooms: ownerRooms,
        vehicles: ownerVehicles,
      });
    } catch (error: any) {
      console.error("Error cargando bienes del posadero:", error);
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "No se pudieron cargar tus bienes registrados";
      Alert.alert("Error", message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOwnerElements(false);
  }, [loadOwnerElements]);

  const openDetails = (kind: "inn" | "room" | "vehicle", item: ElementRecord) => {
    if (kind === "inn") {
      router.push({
        pathname: "/detail-screen/inn",
        params: { id: String(item.id) },
      });
      return;
    }

    if (kind === "room") {
      router.push({
        pathname: "/detail-screen/room",
        params: { id: String(item.id) },
      });
      return;
    }

    router.push({
      pathname: "/detail-screen/vehicle",
      params: { id: String(item.id) },
    });
  };

  const renderInnItem = ({ item }: { item: ElementRecord }) => {
    const isBlocked = Number(item.block) === 1;
    return (
      <Pressable
        style={AdminStyles.elementCard}
        onPress={() => openDetails("inn", item)}
      >
        <View style={AdminStyles.elementRow}>
          {item.image_url ? (
            <Image
              source={{ uri: String(item.image_url) }}
              style={AdminStyles.elementThumb}
              contentFit="cover"
            />
          ) : null}
          <View style={AdminStyles.elementInfo}>
            <Text style={AdminStyles.reservationTitle}>
              {item.name || `Posada #${item.id}`}
            </Text>
            <Text style={AdminStyles.reservationMeta}>ID: {item.id}</Text>
            <Text style={AdminStyles.reservationMeta}>
              Estado: {isBlocked ? "Bloqueada" : String(item.status ?? "Activa")}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  };

  const renderRoomItem = ({ item }: { item: ElementRecord }) => {
    const isBlocked = Number(item.block) === 1;
    return (
      <Pressable
        style={AdminStyles.elementCard}
        onPress={() => openDetails("room", item)}
      >
        <View style={AdminStyles.elementRow}>
          {item.image_url ? (
            <Image
              source={{ uri: String(item.image_url) }}
              style={AdminStyles.elementThumb}
              contentFit="cover"
            />
          ) : null}
          <View style={AdminStyles.elementInfo}>
            <Text style={AdminStyles.reservationTitle}>
              Habitación {item.room_number || `#${item.id}`}
              {item.type ? ` — ${item.type}` : ""}
            </Text>
            <Text style={AdminStyles.reservationMeta}>
              Posada ID: {item.inn_id ?? "N/A"} | ID: {item.id}
            </Text>
            {item.price !== undefined && item.price !== null ? (
              <Text style={AdminStyles.reservationMeta}>
                Precio: ${Number(item.price || 0).toFixed(2)}
              </Text>
            ) : null}
            <Text style={AdminStyles.reservationMeta}>
              Estado: {isBlocked ? "Bloqueada" : String(item.status ?? "Disponible")}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  };

  const renderVehicleItem = ({ item }: { item: ElementRecord }) => {
    const isBlocked = Number(item.block) === 1;
    const vehicleTitle =
      [item.brand, item.model].filter(Boolean).join(" ") || `Vehículo #${item.id}`;

    return (
      <Pressable
        style={AdminStyles.elementCard}
        onPress={() => openDetails("vehicle", item)}
      >
        <View style={AdminStyles.elementRow}>
          {item.image_url ? (
            <Image
              source={{ uri: String(item.image_url) }}
              style={AdminStyles.elementThumb}
              contentFit="cover"
            />
          ) : null}
          <View style={AdminStyles.elementInfo}>
            <Text style={AdminStyles.reservationTitle}>{vehicleTitle}</Text>
            {item.registration_plate ? (
              <Text style={AdminStyles.reservationMeta}>
                Placa: {item.registration_plate}
              </Text>
            ) : null}
            <Text style={AdminStyles.reservationMeta}>
              Posada ID: {item.inn_id ?? "N/A"} | ID: {item.id}
            </Text>
            {item.price !== undefined && item.price !== null ? (
              <Text style={AdminStyles.reservationMeta}>
                Precio: ${Number(item.price || 0).toFixed(2)}
              </Text>
            ) : null}
            <Text style={AdminStyles.reservationMeta}>
              Estado: {isBlocked ? "Bloqueado" : String(item.status ?? "Disponible")}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  };

  if (loading) {
    return (
      <View style={AdminStyles.loadingScreen}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!ownerId) {
    return (
      <View style={AdminStyles.loadingScreen}>
        <Text style={AdminStyles.reservationMeta}>
          No se encontró una sesión activa de posadero.
        </Text>
        <TouchableOpacity
          style={FormStyles.button}
          onPress={() => router.replace("/auth-screen")}
        >
          <Text style={FormStyles.buttonText}>Ir a iniciar sesión</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <FlatList
      style={[FormStyles.keyboardAvoid, FormStyles.screenBody]}
      contentContainerStyle={{ paddingBottom: SPACING.xl * 4 }}
      data={[{ key: "sections" }]}
      keyExtractor={(entry) => entry.key}
      refreshing={refreshing}
      onRefresh={() => loadOwnerElements(true)}
      renderItem={() => (
        <View style={FormStyles.formSlot}>
          <Text style={FormStyles.title}>Mis Elementos (Posadero #{ownerId})</Text>

          <View style={AdminStyles.sectionGroup}>
            <Text style={AdminStyles.sectionHeading}>
              Posadas ({elements.inns.length})
            </Text>
            <FlatList
              data={elements.inns}
              keyExtractor={(item, idx) => `inn-${item.id ?? idx}`}
              renderItem={renderInnItem}
              scrollEnabled={false}
              ListEmptyComponent={
                <Text style={AdminStyles.reservationMeta}>
                  No tienes posadas registradas aún.
                </Text>
              }
            />
          </View>

          <View style={AdminStyles.sectionGroup}>
            <Text style={AdminStyles.sectionHeading}>
              Habitaciones ({elements.rooms.length})
            </Text>
            <FlatList
              data={elements.rooms}
              keyExtractor={(item, idx) => `room-${item.id ?? idx}`}
              renderItem={renderRoomItem}
              scrollEnabled={false}
              ListEmptyComponent={
                <Text style={AdminStyles.reservationMeta}>
                  No tienes habitaciones registradas en tus posadas.
                </Text>
              }
            />
          </View>

          <View style={AdminStyles.sectionGroup}>
            <Text style={AdminStyles.sectionHeading}>
              Vehículos ({elements.vehicles.length})
            </Text>
            <FlatList
              data={elements.vehicles}
              keyExtractor={(item, idx) => `vehicle-${item.id ?? idx}`}
              renderItem={renderVehicleItem}
              scrollEnabled={false}
              ListEmptyComponent={
                <Text style={AdminStyles.reservationMeta}>
                  No tienes vehículos registrados en tus posadas.
                </Text>
              }
            />
          </View>
        </View>
      )}
    />
  );
}