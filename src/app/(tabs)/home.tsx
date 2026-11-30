import FilterChips from "@/components/Filters";
import InnElementMinimal from "@/components/inn-minimal";
import { globalStyles } from "@/constants/global-styles";
import { COLORS, FONTS, RADIUS, SPACING } from "@/constants/theme";
import api from "@/services/axios";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { FlatList } from "react-native-gesture-handler";

type SortMode = "default" | "nameAsc" | "stateAsc";

export default function Tab() {
  const [inns, setInns] = useState<any[]>([]);
  const [filterState, setFilterState] = useState<string | null>(null);
  const [filterCity, setFilterCity] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>("default");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const obtenerInns = async () => {
      try {
        setLoading(true);
        const respuesta = await api.get("/inns");
        if (respuesta.data?.success) {
          setInns(respuesta.data.data || []);
        }
      } catch (error) {
        console.error("Error al cargar las posadas:", error);
      } finally {
        setLoading(false);
      }
    };

    obtenerInns();
  }, []);

  const filteredData = useMemo(() => {
    const result = inns.filter((item: any) => {
      const selectedState = filterState ? item.state === filterState : true;
      const selectedCity = filterCity ? item.municipality === filterCity : true;
      return selectedState && selectedCity;
    });

    if (sortMode === "nameAsc") {
      return [...result].sort((a, b) =>
        String(a.name || a.nombre || "").localeCompare(
          String(b.name || b.nombre || "")
        )
      );
    }

    if (sortMode === "stateAsc") {
      return [...result].sort((a, b) =>
        String(a.state || "").localeCompare(String(b.state || ""))
      );
    }

    return result;
  }, [inns, filterState, filterCity, sortMode]);

  const hasActiveFilters = Boolean(
    filterState || filterCity || sortMode !== "default"
  );

  const clearAll = () => {
    setFilterState(null);
    setFilterCity(null);
    setSortMode("default");
  };

  return (
    <View
      style={[
        globalStyles.screenContainer,
        globalStyles.contentPadding,
        styles.screenBg,
      ]}
    >
      {/* Portada de bienvenida */}
      <View style={styles.heroBanner}>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>EXPLORA Y RESERVA</Text>
        </View>
        <Text style={styles.heroBannerTitle}>
          Bienvenidos a la reservación de posadas
        </Text>
        <Text style={styles.heroBannerSubtitle}>
          Encuentra tu próximo destino ideal por estado o ciudad
        </Text>
      </View>

      {/* Filtros estilo YouTube */}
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

      {/* Listado de posadas */}
      <Text style={styles.sectionHeading}>Posadas disponibles</Text>
      {loading ? (
        <View style={styles.centeredBox}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredData}
          keyExtractor={(item: any) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }: { item: any }) => (
            <View style={styles.cardWrapper}>
              <InnElementMinimal id={item.id.toString()} />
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
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screenBg: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  heroBanner: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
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
    marginBottom: SPACING.sm,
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
    marginBottom: 6,
  },
  listContent: {
    paddingTop: 4,
    paddingBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  cardWrapper: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.accent,
    padding: SPACING.sm,
  },
  centeredBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyBox: {
    marginTop: SPACING.md,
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