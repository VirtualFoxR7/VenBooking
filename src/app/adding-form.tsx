// Resumen: Mantiene TypeScreen con KeyboardAvoidingView y contenedor flexible para que el formulario interno ocupe el espacio restante y desplace su contenido.
import { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { PressableStyles, stylesl } from "@/constants/global-styles";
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
            style={{ flex: 1, width: "100%" }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 24}
        >
            <View
                style={{
                    flex: 1,
                    width: "100%",
                    paddingHorizontal: 16,
                    paddingTop: 16,
                }}
            >
                <Text style={stylesl.title}>Seleccionar Tipo de Entrada</Text>

                <View
                    style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        width: "100%",
                        marginBottom: 16,
                    }}
                >
                    {ENTRY_OPTIONS.map((option) => {
                        const isSelected = selectedType === option.key;
                        return (
                            <TouchableOpacity
                                key={option.key}
                                style={[
                                    stylesl.button,
                                    { flex: 1, marginHorizontal: 4 },
                                    isSelected
                                        ? PressableStyles.FilterChipsS
                                        : { backgroundColor: "#ccc" },
                                ]}
                                onPress={() => setSelectedType(option.key)}
                            >
                                <Text style={stylesl.buttonText}>{option.label}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                <View style={{ flex: 1, width: "100%" }}>{renderForm()}</View>
            </View>
        </KeyboardAvoidingView>
    );
}