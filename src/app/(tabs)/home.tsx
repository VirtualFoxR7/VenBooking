import { useEffect, useMemo, useState } from "react";
import { Text } from "react-native";
import { FlatList, ScrollView } from "react-native-gesture-handler";
import * as SecureStore from "expo-secure-store";
import { InnElement, RoomElement, VehicleElement } from "@/components/resources";
import api from "@/services/axios";
import { InnData } from "@/types/inn";
import { RoomData } from "@/types/room";
import { VehicleData } from "@/types/vehicle";

interface SessionUser {
  id?: number | string;
  user_id?: number | string;
  userId?: number | string;
}

interface StoredSession {
  user?: SessionUser;
}

type OwnedResourceRecord = {
  id: number | string;
  user_id?: number | string;
  inn_id?: number | string;
};

export default function Tab() {
  const [userId, setUserId] = useState<number | null>(null);
  const [inns, setInns] = useState<InnData[]>([]);
  const [rooms, setRooms] = useState<RoomData[]>([]);
  const [vehicles, setVehicles] = useState<VehicleData[]>([]);

  useEffect(() => {
    const fetchOwnerData = async () => {
      try {
        const rawSession = await SecureStore.getItemAsync("userSession");
        let currentUserId: number | null = null;

        if (rawSession) {
          const session = JSON.parse(rawSession) as StoredSession & SessionUser;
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

        const allInns: InnData[] = Array.isArray(innsResponse.data?.data)
          ? innsResponse.data.data
          : Array.isArray(innsResponse.data)
            ? innsResponse.data
            : [];

        const allRooms: RoomData[] = Array.isArray(roomsResponse.data?.data)
          ? roomsResponse.data.data
          : Array.isArray(roomsResponse.data)
            ? roomsResponse.data
            : [];

        const allVehicles: VehicleData[] = Array.isArray(vehiclesResponse.data?.data)
          ? vehiclesResponse.data.data
          : Array.isArray(vehiclesResponse.data)
            ? vehiclesResponse.data
            : [];

        const ownedInns = allInns.filter(
          (item) => Number(item.user_id) === currentUserId
        );
        const ownedInnIds = new Set(ownedInns.map((item) => Number(item.id)));

        const ownedRooms = allRooms.filter((item) => {
          const record = item as RoomData & OwnedResourceRecord;
          return record.user_id !== undefined
            ? Number(record.user_id) === currentUserId
            : ownedInnIds.has(Number(record.inn_id));
        });

        const ownedVehicles = allVehicles.filter((item) => {
          const record = item as VehicleData & OwnedResourceRecord;
          return record.user_id !== undefined
            ? Number(record.user_id) === currentUserId
            : ownedInnIds.has(Number(record.inn_id));
        });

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
        keyExtractor={(item) => `inn-${item.id.toString()}`}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <InnElement id={item.id.toString()} variant="minimal" />
        )}
      />

      <Text>Mis Habitaciones</Text>
      <FlatList
        data={ownerRooms}
        keyExtractor={(item) => `room-${item.id.toString()}`}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <RoomElement id={item.id.toString()} variant="minimal" />
        )}
      />

      <Text>Mis Vehículos</Text>
      <FlatList
        data={ownerVehicles}
        keyExtractor={(item) => `vehicle-${item.id.toString()}`}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <VehicleElement id={item.id.toString()} variant="minimal" />
        )}
      />

      {!userId && <Text>Inicia sesión como posadero para ver tus registros.</Text>}
    </ScrollView>
  );
}