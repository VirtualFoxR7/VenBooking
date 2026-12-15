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
      {options.map((opt) => (
        <Pressable
          key={opt}
          onPress={() => onChange(opt)}
          style={value === opt ? PressableStyles.FilterChipsS : AdminStyles.secondaryAction}
        >
          <Text style={AdminStyles.actionTextDark}>{opt}</Text>
        </Pressable>
      ))}
    </View>
  );
}