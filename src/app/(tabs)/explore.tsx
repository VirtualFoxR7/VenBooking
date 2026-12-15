import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { FlatList } from "react-native-gesture-handler";
import FilterChips from "@/components/filters";
import { InnElement, RoomElement, VehicleElement } from "@/components/resources";
import { PressableStyles, stylesE, stylesl } from "@/constants/global-styles";
import api from "@/services/axios";
import type { InnData } from "@/types/inn";
import type { RoomData } from "@/types/room";
import type { VehicleData } from "@/types/vehicle";

type SearchCategory = "inn" | "room" | "vehicle";
type ResourceListItem = InnData | RoomData | VehicleData;
type SortMode = "default" | "nameAsc" | "stateAsc";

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

const CATEGORY_OPTIONS: { key: SearchCategory; label: string }[] = [
  { key: "inn", label: "Posada" },
  { key: "room", label: "Habitación" },
  { key: "vehicle", label: "Vehículo" },
];

export default function Tab() {
  const [category, setCategory] = useState<SearchCategory>("inn");

  const [inns, setInns] = useState<InnData[]>([]);
  const [rooms, setRooms] = useState<RoomData[]>([]);
  const [vehicles, setVehicles] = useState<VehicleData[]>([]);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterState, setFilterState] = useState<string | null>(null);
  const [filterCity, setFilterCity] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>("default");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    const fetchItemsByCategory = async () => {
      try {
        setLoading(true);
        if (category === "inn") {
          const response = await api.get("/inns");
          if (active && response.data?.success) {
            setInns(Array.isArray(response.data.data) ? response.data.data : []);
          }
        } else if (category === "room") {
          const response = await api.get("/rooms");
          if (active && response.data?.success) {
            setRooms(Array.isArray(response.data.data) ? response.data.data : []);
          }
        } else if (category === "vehicle") {
          const response = await api.get("/vehicles");
          if (active && response.data?.success) {
            setVehicles(Array.isArray(response.data.data) ? response.data.data : []);
          }
        }
      } catch (error) {
        console.error(`Error al cargar elementos de tipo ${category}:`, error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchItemsByCategory();
    return () => {
      active = false;
    };
  }, [category]);

  const handleSelectCategory = (nextCategory: SearchCategory) => {
    setCategory(nextCategory);
    setFilterState(null);
    setFilterCity(null);
  };

  const filteredData = useMemo<ResourceListItem[]>(() => {
    const isUnblocked = (item: { block?: number | string }) => Number(item?.block) !== 1;
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const baseList: ResourceListItem[] =
      category === "inn"
        ? inns.filter((item) => {
            if (!isUnblocked(item)) return false;
            const matchesState = filterState ? item.state === filterState : true;
            const matchesCity = filterCity ? item.municipality === filterCity : true;
            return matchesState && matchesCity;
          })
        : category === "room"
          ? rooms.filter(isUnblocked)
          : vehicles.filter(isUnblocked);

    const searchedList = baseList.filter((item: any) => {
      if (!normalizedQuery) return true;
      const searchableText = [
        item.name,
        item.nombre,
        item.title,
        item.state,
        item.municipality,
        item.ubicacion,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });

    if (sortMode === "nameAsc") {
      return [...searchedList].sort((a: any, b: any) =>
        String(a.name || a.nombre || a.title || "").localeCompare(
          String(b.name || b.nombre || b.title || "")
        )
      );
    }

    if (sortMode === "stateAsc") {
      return [...searchedList].sort((a: any, b: any) =>
        String(a.state || "").localeCompare(String(b.state || ""))
      );
    }

    return searchedList;
  }, [category, inns, rooms, vehicles, searchQuery, filterState, filterCity, sortMode]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() || filterState || filterCity || sortMode !== "default"
  );

  const clearAll = () => {
    setSearchQuery("");
    setFilterState(null);
    setFilterCity(null);
    setSortMode("default");
  };

  const renderFilters = () => {
    if (category !== "inn") {
      return null;
    }

    return (
      <View style={{ width: "100%", marginBottom: 8 }}>
        <FilterChips fieldKey="state" onSelectFilter={(val) => setFilterState(val)} />
        <FilterChips fieldKey="city" onSelectFilter={(val) => setFilterCity(val)} />
      </View>
    );
  };

  const renderListItem = ({ item }: { item: ResourceListItem }) => {
    const itemId = item.id.toString();

    if (category === "room") {
      return (
        <View style={stylesE.innCardWrapper}>
          <RoomElement id={itemId} variant="full" />
        </View>
      );
    }
    if (category === "vehicle") {
      return (
        <View style={stylesE.innCardWrapper}>
          <VehicleElement id={itemId} variant="full" />
        </View>
      );
    }
    return (
      <View style={stylesE.innCardWrapper}>
        <InnElement id={itemId} variant="full" />
      </View>
    );
  };

  return (
    <View style={stylesE.container}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          width: "100%",
          paddingHorizontal: 12,
          paddingTop: 12,
          paddingBottom: 4,
        }}
      >
        {CATEGORY_OPTIONS.map((option) => {
          const isSelected = category === option.key;
          return (
            <TouchableOpacity
              key={option.key}
              style={[
                stylesl.button,
                { flex: 1, marginHorizontal: 4 },
                isSelected ? PressableStyles.FilterChipsS : { backgroundColor: "#ccc" },
              ]}
              onPress={() => handleSelectCategory(option.key)}
            >
              <Text style={stylesl.buttonText}>{option.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={stylesE.searchSection}>
        <View style={stylesE.searchBox}>
          <Text style={stylesE.searchIcon} accessibilityLabel="Buscar">
            🔍
          </Text>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Buscar..."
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
              sortMode === "stateAsc" && stylesE.ytChipTextActive,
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

        {renderFilters()}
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

      {loading ? (
        <View style={stylesE.centeredBox}>
          <ActivityIndicator color={OCEAN_COLORS.deepBlue} />
        </View>
      ) : (
        <FlatList
          data={filteredData}
          keyExtractor={(item) => `${category}-${item.id.toString()}`}
          contentContainerStyle={stylesE.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={renderListItem}
          ListEmptyComponent={
            <View style={stylesE.emptyBox}>
              <Text style={stylesE.emptyTitle}>No se encontraron resultados</Text>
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