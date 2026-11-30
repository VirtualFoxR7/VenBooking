import FilterChips from "@/components/Filters";
import InnElementMinimal from "@/components/inn-minimal";
import { FONTS, RADIUS, SPACING } from "@/constants/theme";
import api from "@/services/axios";
import { stylesE } from "@/constants/global-styles";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { FlatList } from "react-native-gesture-handler";

const OCEAN_COLORS = {
  deepBlue: "#345DA7",
  mediumBlue: "#3B8AC4",
  lightBlue: "#4BB4DE",
  warmSand: "#EFDBCB",
  surface: "#FFFFFF",
  textDark: "#1B3358",
  textMuted: "#3B8AC4",
  textInverse: "#FFFFFF",
};

type SortMode = "default" | "nameAsc" | "stateAsc";

export default function Tab() {
  const [inns, setInns] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterState, setFilterState] = useState<string | null>(null);
  const [filterCity, setFilterCity] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>("default");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchInns = async () => {
      try {
        setLoading(true);
        const response = await api.get("/inns");
        if (response.data?.success) {
          setInns(response.data.data || []);
        }
      } catch (error) {
        console.error("Error al cargar las posadas:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInns();
  }, []);

  const filteredData = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const result = inns.filter((item: any) => {
      const matchesState = filterState ? item.state === filterState : true;
      const matchesCity = filterCity ? item.municipality === filterCity : true;

      const searchableText = [
        item.name,
        item.nombre,
        item.state,
        item.municipality,
        item.ubicacion,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = normalizedQuery
        ? searchableText.includes(normalizedQuery)
        : true;

      return matchesState && matchesCity && matchesSearch;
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
  }, [inns, searchQuery, filterState, filterCity, sortMode]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() || filterState || filterCity || sortMode !== "default"
  );

  const clearAll = () => {
    setSearchQuery("");
    setFilterState(null);
    setFilterCity(null);
    setSortMode("default");
  };

  return (
    <View style={stylesE.container}>
      {/* Buscador con lupa */}
      <View style={stylesE.searchSection}>
        <View style={stylesE.searchBox}>
          <Text style={stylesE.searchIcon} accessibilityLabel="Buscar">
            🔍
          </Text>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Buscar Posada"
            placeholderTextColor={OCEAN_COLORS.textMuted}
            style={stylesE.searchInput}
            autoCapitalize="none"
            autoCorrect={false}
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery("")}
              style={({ pressed }) => [
                stylesE.clearSearchBtn,
                pressed && stylesE.pressed,
              ]}
            >
              <Text style={stylesE.clearSearchText}>✕</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Barra de filtros estilo YouTube sin ScrollView envolviendo FlatList */}
      <View style={stylesE.ytChipsBar}>
        <View style={stylesE.quickChipsRow}>
          <Pressable
            onPress={clearAll}
            style={({ pressed }) => [
              stylesE.ytChip,
              !hasActiveFilters && stylesE.ytChipActive,
              pressed && stylesE.pressed,
            ]}
          >
            <Text
              style={[
                stylesE.ytChipText,
                !hasActiveFilters && stylesE.ytChipTextActive,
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
              stylesE.ytChip,
              sortMode === "nameAsc" && stylesE.ytChipActive,
              pressed && stylesE.pressed,
            ]}
          >
            <Text
              style={[
                stylesE.ytChipText,
                sortMode === "nameAsc" && stylesE.ytChipTextActive,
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
              stylesE.ytChip,
              sortMode === "stateAsc" && stylesE.ytChipActive,
              pressed && stylesE.pressed,
            ]}
          >
            <Text
              style={[
                stylesE.ytChipText,
                sortMode === "stateAsc" && stylesE.ytChipTextActive,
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

      {hasActiveFilters && (
        <View style={stylesE.summaryRow}>
          <Text style={stylesE.resultsText}>
            {filteredData.length}{" "}
            {filteredData.length === 1 ? "resultado" : "resultados"}
          </Text>
          <Pressable
            onPress={clearAll}
            style={({ pressed }) => [pressed && stylesE.pressed]}
          >
            <Text style={stylesE.clearLinkText}>Restablecer</Text>
          </Pressable>
        </View>
      )}

      {/* Listado de resultados */}
      {loading ? (
        <View style={stylesE.centeredBox}>
          <ActivityIndicator color={OCEAN_COLORS.deepBlue} />
        </View>
      ) : (
        <FlatList
          data={filteredData}
          keyExtractor={(item: any) => item.id.toString()}
          contentContainerStyle={stylesE.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }: { item: any }) => (
            <View style={stylesE.innCardWrapper}>
              <InnElementMinimal id={item.id.toString()} />
            </View>
          )}
          ListEmptyComponent={
            <View style={stylesE.emptyBox}>
              <Text style={stylesE.emptyTitle}>No se encontraron posadas</Text>
              <Text style={stylesE.emptySubtitle}>
                Prueba con otro término de búsqueda o toca &quot;Todos&quot;.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

