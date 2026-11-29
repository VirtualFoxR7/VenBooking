// Resumen: Componente reutilizable que navega a la pantalla de reservación enviando assetType, assetId y los datos serializados del bien.
import { Text, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import { stylesl } from "@/constants/global-styles";
import { AssetSnapshot, AssetType } from "@/types/reservation";

interface ReserveButtonProps {
    assetType: AssetType;
    asset: AssetSnapshot;
    label?: string;
    disabled?: boolean;
}

export function ReserveButton({
    assetType,
    asset,
    label = "Reservar",
    disabled = false,
}: ReserveButtonProps) {
    const handlePress = () => {
        const resolvedId = asset?.id ?? "";
        if (!resolvedId) return;

        router.push({
            pathname: "/reservation-screen",
            params: {
                assetType,
                assetId: String(resolvedId),
                assetSnapshot: JSON.stringify(asset),
            },
        });
    };

    return (
        <TouchableOpacity
            style={[
                stylesl.button,
                { marginTop: 12 },
                disabled && { opacity: 0.5 },
            ]}
            onPress={handlePress}
            disabled={disabled || !asset?.id}
        >
            <Text style={stylesl.buttonText}>{label}</Text>
        </TouchableOpacity>
    );
}