// Resumen: Migra TypeScreen a FormStyles reutilizando roleRow y roleOption para cambiar entre InnForm, RoomForm y VehicleForm sin estilos en línea.
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { FormStyles } from "@/constants/global-styles";
import InnForm from "@/components/forms/inn-form";
import RoomForm from "@/components/forms/room-form";
import VehicleForm from "@/components/forms/vehicle-form";

type EntryType = "inn" | "room" | "vehicle";

const ENTRY_OPTIONS: { key: EntryType; label: string }[] = [
  { key: "inn", label: "Posada" },
  { key: "room", label: "Habitación" },
  { key: "vehicle", label: "Vehículo" },
];

export default function TypeScreen() {
  const [selectedType, setSelectedType] = useState<EntryType>("inn");

  const renderForm = () => {
    switch (selectedType) {
      case "inn":
        return <InnForm />;
      case "room":
        return <RoomForm />;
      case "vehicle":
        return <VehicleForm />;
      default:
        return null;
    }
  };

  return (
    <KeyboardAvoidingView
      style={FormStyles.keyboardAvoid}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 24}
    >
      <View style={FormStyles.screenBody}>
        <Text style={FormStyles.title}>Seleccionar Tipo de Bien</Text>

        <View style={FormStyles.roleRow}>
          {ENTRY_OPTIONS.map((option) => {
            const isSelected = selectedType === option.key;
            return (
              <TouchableOpacity
                key={option.key}
                style={isSelected ? FormStyles.roleOptionActive : FormStyles.roleOption}
                onPress={() => setSelectedType(option.key)}
              >
                <Text
                  style={
                    isSelected
                      ? FormStyles.roleOptionTextActive
                      : FormStyles.roleOptionText
                  }
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={FormStyles.formSlot}>{renderForm()}</View>
      </View>
    </KeyboardAvoidingView>
  );
}