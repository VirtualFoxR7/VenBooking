// Resumen: Actualiza FilterChips para dar contenedor, borde y tipografía propia a los chips no seleccionados usando PressableStyles y Colors desde @/constants/colors.
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";
import { Colors } from "@/constants/colors";
import { PressableStyles } from "@/constants/global-styles";
import api from "@/services/axios";

type LocationFieldKey = "state" | "city" | "parish";

interface LocationRecord {
  id?: number | string;
  name?: string;
  state_id?: number;
  municipality_id?: number;
}

interface Props {
  fieldKey: LocationFieldKey;
  stateId?: number | null;
  municipalityId?: number | null;
  onSelectFilter: (value: string | null) => void;
}

const ENDPOINT_BY_FIELD: Record<LocationFieldKey, string> = {
  state: "/states",
  city: "/municipalities",
  parish: "/parishes",
};

export default function FilterChips({
  fieldKey,
  stateId = null,
  municipalityId = null,
  onSelectFilter,
}: Props) {
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [options, setOptions] = useState<string[]>(["Todos"]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    const loadLocationOptions = async () => {
      setLoading(true);
      setSelectedItem(null);
      onSelectFilter(null);

      try {
        const endpoint = ENDPOINT_BY_FIELD[fieldKey];
        const params: Record<string, number> = {};

        if (fieldKey === "city" && stateId) {
          params.state_id = stateId;
        }
        if (fieldKey === "parish" && municipalityId) {
          params.municipality_id = municipalityId;
        }

        const response = await api.get(endpoint, { params });
        const rawList: LocationRecord[] = Array.isArray(response.data?.data)
          ? response.data.data
          : Array.isArray(response.data)
            ? response.data
            : [];

        const names = rawList
          .map((item) => item?.name?.trim())
          .filter((name): name is string => Boolean(name));

        if (isMounted) {
          setOptions(["Todos", ...Array.from(new Set(names))]);
        }
      } catch (error) {
        console.error(`Error al cargar opciones de filtro para ${fieldKey}:`, error);
        if (isMounted) {
          setOptions(["Todos"]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadLocationOptions();

    return () => {
      isMounted = false;
    };
  }, [fieldKey, stateId, municipalityId]);

  const handlePress = (item: string) => {
    const valueToPass = item === "Todos" ? null : item;
    setSelectedItem(valueToPass);
    onSelectFilter(valueToPass);
  };

  if (loading) {
    return (
      <View style={PressableStyles.filterChipsLoading}>
        <ActivityIndicator size="small" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={PressableStyles.filterChipsWrapper}>
      <FlatList
        data={options}
        keyExtractor={(item) => `${fieldKey}-${item}`}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => {
          const isSelected =
            selectedItem === item ||
            (item === "Todos" && selectedItem === null);

          return (
            <Pressable
              style={({ pressed }) => [
                isSelected
                  ? PressableStyles.FilterChipsS
                  : PressableStyles.FilterChipsUnS,
                pressed && PressableStyles.FilterChipsPressed,
              ]}
              onPress={() => handlePress(item)}
            >
              <Text
                style={
                  isSelected
                    ? PressableStyles.filterChipTextS
                    : PressableStyles.filterChipTextUnS
                }
                numberOfLines={1}
              >
                {item}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}