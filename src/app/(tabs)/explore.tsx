// Resumen: Filtra en cliente los registros con block === 1 en posadas, habitaciones y vehículos para mostrar únicamente elementos desbloqueados en la pestaña de búsqueda.
import { useEffect, useMemo, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { FlatList } from "react-native-gesture-handler";
import FilterChips from "@/components/Filters";
import InnElement from "@/components/inn/full";
import RoomElement from "@/components/room/full";
import VehicleElement from "@/components/vehicle/full";
import { PressableStyles, stylesl } from "@/constants/global-styles";
import api from "@/services/axios";

type SearchCategory = "inn" | "room" | "vehicle";

const CATEGORY_OPTIONS: { key: SearchCategory; label: string }[] = [
  { key: "inn", label: "Posada" },
  { key: "room", label: "Habitación" },
  { key: "vehicle", label: "Vehículo" },
];

export default function Tab() {
  const [category, setCategory] = useState<SearchCategory>("inn");

  const [inns, setInns] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);

  const [filterState, setFilterState] = useState<string | null>(null);
  const [filterCity, setFilterCity] = useState<string | null>(null);

  useEffect(() => {
    const fetchItemsByCategory = async () => {
      try {
        if (category === "inn") {
          const response = await api.get("/inns");
          if (response.data?.success) {
            setInns(Array.isArray(response.data.data) ? response.data.data : []);
          }
        } else if (category === "room") {
          const response = await api.get("/rooms");
          if (response.data?.success) {
            setRooms(Array.isArray(response.data.data) ? response.data.data : []);
          }
        } else if (category === "vehicle") {
          const response = await api.get("/vehicles");
          if (response.data?.success) {
            setVehicles(Array.isArray(response.data.data) ? response.data.data : []);
          }
        }
      } catch (error) {
        console.error(`Error al cargar elementos de tipo ${category}:`, error);
      }
    };

    fetchItemsByCategory();
  }, [category]);

  const handleSelectCategory = (nextCategory: SearchCategory) => {
    setCategory(nextCategory);
    setFilterState(null);
    setFilterCity(null);
  };

  const filteredData = useMemo(() => {
    const isUnblocked = (item: any) => Number(item?.block) !== 1;

    if (category === "inn") {
      return inns.filter((item: any) => {
        if (!isUnblocked(item)) return false;
        const matchesState = filterState ? item.state === filterState : true;
        const matchesCity = filterCity ? item.municipality === filterCity : true;
        return matchesState && matchesCity;
      });
    }

    if (category === "room") {
      return rooms.filter(isUnblocked);
    }

    return vehicles.filter(isUnblocked);
  }, [category, inns, rooms, vehicles, filterState, filterCity]);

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

  const renderListItem = ({ item }: { item: any }) => {
    if (category === "room") {
      return <RoomElement id={item.id.toString()} />;
    }
    if (category === "vehicle") {
      return <VehicleElement id={item.id.toString()} />;
    }
    return <InnElement id={item.id.toString()} />;
  };

  return (
    <View style={{ flex: 1, width: "100%" }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          width: "100%",
          paddingHorizontal: 12,
          paddingTop: 12,
          paddingBottom: 8,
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

      {renderFilters()}

      <FlatList
        data={filteredData}
        keyExtractor={(item: any) => `${category}-${item.id.toString()}`}
        contentContainerStyle={{ paddingBottom: 90 }}
        renderItem={renderListItem}
      />
    </View>
  );
}