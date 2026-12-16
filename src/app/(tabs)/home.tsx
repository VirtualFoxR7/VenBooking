// Resumen: Separa la lógica del componente Tab del posadero respecto de su hoja de estilos, importando OwnerDashboardStyles desde @/constants/global-styles y eliminando StyleSheet local.
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
} from "react-native";
import { FlatList, ScrollView } from "react-native-gesture-handler";
import * as SecureStore from "expo-secure-store";
import FilterChips from "@/components/filters";
import { InnElement, RoomElement, VehicleElement } from "@/components/resources";
import { globalStyles, OwnerDashboardStyles } from "@/constants/global-styles";
import { Colors } from "@/constants/colors";
import api from "@/services/axios";
import type { InnData } from "@/types/inn";
import type { RoomData } from "@/types/room";
import type { VehicleData } from "@/types/vehicle";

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

type SortMode = "default" | "nameAsc" | "stateAsc";

export default function Tab() {
  const [userId, setUserId] = useState<number | null>(null);
  const [inns, setInns] = useState<InnData[]>([]);
  const [rooms, setRooms] = useState<RoomData[]>([]);
  const [vehicles, setVehicles] = useState<VehicleData[]>([]);
  const [filterState, setFilterState] = useState<string | null>(null);
  const [filterCity, setFilterCity] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>("default");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    const fetchOwnerData = async () => {
      try {
        setLoading(true);
        const rawSession = await SecureStore.getItemAsync("userSession");
        let currentUserId: number | null = null;

        if (rawSession) {
          const session = JSON.parse(rawSession) as StoredSession & SessionUser;
          const currentUser = session?.user || session;
          const resolvedId =
            currentUser?.id ?? currentUser?.user_id ?? currentUser?.userId;
          if (resolvedId) {
            currentUserId = Number(resolvedId);
            if (active) setUserId(currentUserId);
          }
        }

        if (!currentUserId) {
          if (active) {
            setInns([]);
            setRooms([]);
            setVehicles([]);
          }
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

        if (active) {
          setInns(ownedInns);
          setRooms(ownedRooms);
          setVehicles(ownedVehicles);
        }
      } catch (error) {
        console.error("Error al cargar los registros del posadero:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchOwnerData();
    return () => {
      active = false;
    };
  }, []);

  const filteredInns = useMemo(() => {
    const result = inns.filter((item: any) => {
      const selectedState = filterState ? item.state === filterState : true;
      const selectedCity = filterCity ? item.municipality === filterCity : true;
      return selectedState && selectedCity;
    });

    if (sortMode === "nameAsc") {
      return [...result].sort((a: any, b: any) =>
        String(a.name || a.nombre || "").localeCompare(
          String(b.name || b.nombre || "")
        )
      );
    }

    if (sortMode === "stateAsc") {
      return [...result].sort((a: any, b: any) =>
        String(a.state || "").localeCompare(String(b.state || ""))
      );
    }

    return result;
  }, [inns, filterState, filterCity, sortMode]);

  const ownerRooms = useMemo(() => rooms, [rooms]);
  const ownerVehicles = useMemo(() => vehicles, [vehicles]);

  const hasActiveFilters = Boolean(
    filterState || filterCity || sortMode !== "default"
  );

  const clearAll = () => {
    setFilterState(null);
    setFilterCity(null);
    setSortMode("default");
  };

  return (
    <ScrollView
      style={[globalStyles.screenContainer, OwnerDashboardStyles.screenBg]}
      contentContainerStyle={[
        globalStyles.contentPadding,
        OwnerDashboardStyles.scrollContent,
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={OwnerDashboardStyles.heroBanner}>
        <View style={OwnerDashboardStyles.heroBadge}>
          <Text style={OwnerDashboardStyles.heroBadgeText}>PANEL DE POSADERO</Text>
        </View>
        <Text style={OwnerDashboardStyles.heroBannerTitle}>
          Gestión de tus posadas y recursos
        </Text>
        <Text style={OwnerDashboardStyles.heroBannerSubtitle}>
          Revisa tus posadas, habitaciones y vehículos registrados
        </Text>
      </View>

      <View style={OwnerDashboardStyles.ytChipsBar}>
        <View style={OwnerDashboardStyles.quickChipsRow}>
          <Pressable
            onPress={clearAll}
            style={({ pressed }) => [
              OwnerDashboardStyles.ytChip,
              !hasActiveFilters && OwnerDashboardStyles.ytChipActive,
              pressed && OwnerDashboardStyles.pressed,
            ]}
          >
            <Text
              style={[
                OwnerDashboardStyles.ytChipText,
                !hasActiveFilters && OwnerDashboardStyles.ytChipTextActive,
              ]}
            >
              Todos
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              setSortMode((prev) => (prev === "nameAsc" ? "default" : "nameAsc"))
            }
            style={({ pressed }) => [
              OwnerDashboardStyles.ytChip,
              sortMode === "nameAsc" && OwnerDashboardStyles.ytChipActive,
              pressed && OwnerDashboardStyles.pressed,
            ]}
          >
            <Text
              style={[
                OwnerDashboardStyles.ytChipText,
                sortMode === "nameAsc" && OwnerDashboardStyles.ytChipTextActive,
              ]}
            >
              A–Z Nombre
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              setSortMode((prev) =>
                prev === "stateAsc" ? "default" : "stateAsc"
              )
            }
            style={({ pressed }) => [
              OwnerDashboardStyles.ytChip,
              sortMode === "stateAsc" && OwnerDashboardStyles.ytChipActive,
              pressed && OwnerDashboardStyles.pressed,
            ]}
          >
            <Text
              style={[
                OwnerDashboardStyles.ytChipText,
                sortMode === "stateAsc" && OwnerDashboardStyles.ytChipTextActive,
              ]}
            >
              Por estado
            </Text>
          </Pressable>
        </View>

        <FilterChips
          fieldKey="state"
          onSelectFilter={(val) => setFilterState(val)}
        />
        <FilterChips
          fieldKey="city"
          onSelectFilter={(val) => setFilterCity(val)}
        />
      </View>

      {loading ? (
        <View style={OwnerDashboardStyles.centeredBox}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : !userId ? (
        <View style={OwnerDashboardStyles.emptyBox}>
          <Text style={OwnerDashboardStyles.emptyTitle}>Sesión no iniciada</Text>
          <Text style={OwnerDashboardStyles.emptySubtitle}>
            Inicia sesión como posadero para ver tus registros.
          </Text>
        </View>
      ) : (
        <>
          <Text style={OwnerDashboardStyles.sectionHeading}>Mis Posadas</Text>
          <FlatList
            data={filteredInns}
            keyExtractor={(item) => `inn-${item.id.toString()}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={OwnerDashboardStyles.horizontalListContent}
            renderItem={({ item }) => (
              <View style={OwnerDashboardStyles.horizontalCardWrapper}>
                <InnElement id={item.id.toString()} variant="minimal" />
              </View>
            )}
            ListEmptyComponent={
              <View style={OwnerDashboardStyles.emptyBox}>
                <Text style={OwnerDashboardStyles.emptyTitle}>
                  No hay posadas disponibles
                </Text>
                <Text style={OwnerDashboardStyles.emptySubtitle}>
                  Prueba cambiando los filtros o toca &quot;Todos&quot;.
                </Text>
              </View>
            }
          />

          <Text style={OwnerDashboardStyles.sectionHeading}>Mis Habitaciones</Text>
          <FlatList
            data={ownerRooms}
            keyExtractor={(item) => `room-${item.id.toString()}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={OwnerDashboardStyles.horizontalListContent}
            renderItem={({ item }) => (
              <View style={OwnerDashboardStyles.horizontalCardWrapper}>
                <RoomElement id={item.id.toString()} variant="minimal" />
              </View>
            )}
            ListEmptyComponent={
              <View style={OwnerDashboardStyles.emptyBox}>
                <Text style={OwnerDashboardStyles.emptyTitle}>
                  No hay habitaciones registradas
                </Text>
                <Text style={OwnerDashboardStyles.emptySubtitle}>
                  Las habitaciones asociadas a tus posadas aparecerán aquí.
                </Text>
              </View>
            }
          />

          <Text style={OwnerDashboardStyles.sectionHeading}>Mis Vehículos</Text>
          <FlatList
            data={ownerVehicles}
            keyExtractor={(item) => `vehicle-${item.id.toString()}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={OwnerDashboardStyles.horizontalListContent}
            renderItem={({ item }) => (
              <View style={OwnerDashboardStyles.horizontalCardWrapper}>
                <VehicleElement id={item.id.toString()} variant="minimal" />
              </View>
            )}
            ListEmptyComponent={
              <View style={OwnerDashboardStyles.emptyBox}>
                <Text style={OwnerDashboardStyles.emptyTitle}>
                  No hay vehículos registrados
                </Text>
                <Text style={OwnerDashboardStyles.emptySubtitle}>
                  Los vehículos asociados a tu cuenta aparecerán aquí.
                </Text>
              </View>
            }
          />
        </>
      )}
    </ScrollView>
  );
}