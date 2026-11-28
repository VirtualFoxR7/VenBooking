// Resumen: Actualiza Tab para leer la sesión del usuario desde SecureStore y mostrar únicamente las posadas, habitaciones y vehículos registrados por el posadero actual, eliminando los listados generales.
import { useEffect, useMemo, useState } from "react";
import { Text } from "react-native";
import { FlatList, ScrollView } from "react-native-gesture-handler";
import * as SecureStore from "expo-secure-store";
import InnElementMinimal from "@/components/inn/minimal";
import RoomElementMinimal from "@/components/room/minimal";
import VehicleElementMinimal from "@/components/vehicle/minimal";
import api from "@/services/axios";

export default function Tab() {
  const [userId, setUserId] = useState<number | null>(null);
  const [inns, setInns] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);

  useEffect(() => {
    const fetchOwnerData = async () => {
      try {
        const rawSession = await SecureStore.getItemAsync("userSession");
        let currentUserId: number | null = null;

        if (rawSession) {
          const session = JSON.parse(rawSession);
          const currentUser = session?.user || session;
          const resolvedId =
            currentUser?.id ?? currentUser?.user_id ?? currentUser?.userId;
          if (resolvedId) {
            currentUserId = Number(resolvedId);
            setUserId(currentUserId);
          }
        }

        if (!currentUserId) {
          setInns([]);
          setRooms([]);
          setVehicles([]);
          return;
        }

        const [innsResponse, roomsResponse, vehiclesResponse] = await Promise.all([
          api.get("/inns"),
          api.get("/rooms"),
          api.get("/vehicles"),
        ]);

        const allInns: any[] = Array.isArray(innsResponse.data?.data)
          ? innsResponse.data.data
          : Array.isArray(innsResponse.data)
            ? innsResponse.data
            : [];

        const allRooms: any[] = Array.isArray(roomsResponse.data?.data)
          ? roomsResponse.data.data
          : Array.isArray(roomsResponse.data)
            ? roomsResponse.data
            : [];

        const allVehicles: any[] = Array.isArray(vehiclesResponse.data?.data)
          ? vehiclesResponse.data.data
          : Array.isArray(vehiclesResponse.data)
            ? vehiclesResponse.data
            : [];

        const ownedInns = allInns.filter(
          (item: any) => Number(item.user_id) === currentUserId
        );
        const ownedInnIds = new Set(ownedInns.map((item: any) => Number(item.id)));

        const ownedRooms = allRooms.filter((item: any) =>
          item.user_id !== undefined
            ? Number(item.user_id) === currentUserId
            : ownedInnIds.has(Number(item.inn_id))
        );

        const ownedVehicles = allVehicles.filter((item: any) =>
          item.user_id !== undefined
            ? Number(item.user_id) === currentUserId
            : ownedInnIds.has(Number(item.inn_id))
        );

        setInns(ownedInns);
        setRooms(ownedRooms);
        setVehicles(ownedVehicles);
      } catch (error) {
        console.error("Error al cargar los registros del posadero:", error);
      }
    };

    fetchOwnerData();
  }, []);

  const ownerInns = useMemo(() => inns, [inns]);
  const ownerRooms = useMemo(() => rooms, [rooms]);
  const ownerVehicles = useMemo(() => vehicles, [vehicles]);

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingBottom: 100, paddingHorizontal: 12, paddingTop: 12 }}
      showsVerticalScrollIndicator={false}
    >
      <Text>Mis Posadas</Text>
      <FlatList
        data={ownerInns}
        keyExtractor={(item: any) => `inn-${item.id.toString()}`}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }: { item: any }) => (
          <InnElementMinimal id={item.id.toString()} />
        )}
      />

      <Text>Mis Habitaciones</Text>
      <FlatList
        data={ownerRooms}
        keyExtractor={(item: any) => `room-${item.id.toString()}`}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }: { item: any }) => (
          <RoomElementMinimal id={item.id.toString()} />
        )}
      />

      <Text>Mis Vehículos</Text>
      <FlatList
        data={ownerVehicles}
        keyExtractor={(item: any) => `vehicle-${item.id.toString()}`}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }: { item: any }) => (
          <VehicleElementMinimal id={item.id.toString()} />
        )}
      />

      {!userId && <Text>Inicia sesión como posadero para ver tus registros.</Text>}
    </ScrollView>
  );
}