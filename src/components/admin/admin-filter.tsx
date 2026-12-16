// Resumen: Aplica el estilo de texto seleccionado (filterChipTextS) cuando el chip coincide con value en AdminFilterChips, manteniendo actionTextDark en los no seleccionados.
import { Pressable, Text, View } from "react-native";
import { AdminStyles, PressableStyles } from "@/constants/global-styles";

interface AdminFilterChipsProps<T extends string> {
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
}

export default function AdminFilterChips<T extends string>({
  options,
  value,
  onChange,
}: AdminFilterChipsProps<T>) {
  return (
    <View style={AdminStyles.filterRow}>
      {options.map((opt) => {
        const isSelected = value === opt;
        return (
          <Pressable
            key={opt}
            onPress={() => onChange(opt)}
            style={
              isSelected
                ? PressableStyles.FilterChipsS
                : AdminStyles.secondaryAction
            }
          >
            <Text
              style={
                isSelected
                  ? PressableStyles.filterChipTextS
                  : AdminStyles.actionTextDark
              }
            >
              {opt}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}