import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { FlatList, ScrollView } from "react-native-gesture-handler";
import * as SecureStore from "expo-secure-store";
import FilterChips from "@/components/filters";
import { InnElement, RoomElement, VehicleElement } from "@/components/resources";
import { globalStyles } from "@/constants/global-styles";
import { COLORS, FONTS, RADIUS, SPACING } from "@/constants/theme";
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
      style={[globalStyles.screenContainer, styles.screenBg]}
      contentContainerStyle={[globalStyles.contentPadding, styles.scrollContent]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroBanner}>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>PANEL DE POSADERO</Text>
        </View>
        <Text style={styles.heroBannerTitle}>
          Gestión de tus posadas y recursos
        </Text>
        <Text style={styles.heroBannerSubtitle}>
          Revisa tus posadas, habitaciones y vehículos registrados
        </Text>
      </View>

      <View style={styles.ytChipsBar}>
        <View style={styles.quickChipsRow}>
          <Pressable
            onPress={clearAll}
            style={({ pressed }) => [
              styles.ytChip,
              !hasActiveFilters && styles.ytChipActive,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.ytChipText,
                !hasActiveFilters && styles.ytChipTextActive,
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
              styles.ytChip,
              sortMode === "nameAsc" && styles.ytChipActive,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.ytChipText,
                sortMode === "nameAsc" && styles.ytChipTextActive,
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
              styles.ytChip,
              sortMode === "stateAsc" && styles.ytChipActive,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.ytChipText,
                sortMode === "stateAsc" && styles.ytChipTextActive,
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
        <View style={styles.centeredBox}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      ) : !userId ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Sesión no iniciada</Text>
          <Text style={styles.emptySubtitle}>
            Inicia sesión como posadero para ver tus registros.
          </Text>
        </View>
      ) : (
        <>
          <Text style={styles.sectionHeading}>Mis Posadas</Text>
          <FlatList
            data={filteredInns}
            keyExtractor={(item) => `inn-${item.id.toString()}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalListContent}
            renderItem={({ item }) => (
              <View style={styles.horizontalCardWrapper}>
                <InnElement id={item.id.toString()} variant="minimal" />
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>No hay posadas disponibles</Text>
                <Text style={styles.emptySubtitle}>
                  Prueba cambiando los filtros o toca &quot;Todos&quot;.
                </Text>
              </View>
            }
          />

          <Text style={styles.sectionHeading}>Mis Habitaciones</Text>
          <FlatList
            data={ownerRooms}
            keyExtractor={(item) => `room-${item.id.toString()}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalListContent}
            renderItem={({ item }) => (
              <View style={styles.horizontalCardWrapper}>
                <RoomElement id={item.id.toString()} variant="minimal" />
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>No hay habitaciones registradas</Text>
                <Text style={styles.emptySubtitle}>
                  Las habitaciones asociadas a tus posadas aparecerán aquí.
                </Text>
              </View>
            }
          />

          <Text style={styles.sectionHeading}>Mis Vehículos</Text>
          <FlatList
            data={ownerVehicles}
            keyExtractor={(item) => `vehicle-${item.id.toString()}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalListContent}
            renderItem={({ item }) => (
              <View style={styles.horizontalCardWrapper}>
                <VehicleElement id={item.id.toString()} variant="minimal" />
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>No hay vehículos registrados</Text>
                <Text style={styles.emptySubtitle}>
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

const styles = StyleSheet.create({
  screenBg: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 100,
    gap: SPACING.sm,
  },
  heroBanner: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.xs,
    borderWidth: 1.5,
    borderColor: COLORS.accent,
  },
  heroBadge: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.xs ?? 6,
  },
  heroBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 1,
    color: COLORS.textInverse,
  },
  heroBannerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.textInverse,
    marginBottom: 6,
  },
  heroBannerSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: "#EFDBCB",
  },
  ytChipsBar: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.accent,
    paddingBottom: SPACING.sm,
    marginBottom: SPACING.xs,
    gap: 6,
  },
  quickChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  ytChip: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  ytChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  ytChipText: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    color: COLORS.primary,
  },
  ytChipTextActive: {
    color: COLORS.textInverse,
  },
  sectionHeading: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.primary,
    marginTop: 4,
    marginBottom: 2,
  },
  horizontalListContent: {
    paddingVertical: 4,
    gap: SPACING.sm,
  },
  horizontalCardWrapper: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.accent,
    padding: SPACING.sm,
  },
  centeredBox: {
    paddingVertical: SPACING.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyBox: {
    marginTop: SPACING.xs,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.accent,
    alignItems: "center",
  },
  emptyTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.primary,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.85,
  },
});