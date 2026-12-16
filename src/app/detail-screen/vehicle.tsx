// Resumen: Migra VehicleDetails a DetailsStyles, FormStyles y AdminStyles usando tokens de Colors sin estilos en línea, stylesl ni colores fijos.
import { AdminStyles, DetailsStyles, FormStyles } from "@/constants/global-styles";
import { Colors } from "@/constants/colors";
import api from "@/services/axios";
import { VehicleData } from "@/types/vehicle";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from "react-native";
import { ReserveButton } from "@/components/reserve-button";

type VehicleDetailRecord = VehicleData & {
    block?: number | string | boolean | null;
    user_id?: number | string;
};

const normalizeBlockFlag = (value: unknown): number => {
    if (typeof value === "boolean") return value ? 1 : 0;
    const parsed = Number(value);
    return parsed === 1 ? 1 : 0;
};

export default function VehicleDetails() {
    const { id } = useLocalSearchParams();
    const vehicleId = Array.isArray(id) ? id[0] : id;

    const [vehicle, setVehicle] = useState<VehicleDetailRecord | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [currentUserId, setCurrentUserId] = useState<number | null>(null);
    const [isInnkeeper, setIsInnkeeper] = useState(false);
    const [ownerInnIds, setOwnerInnIds] = useState<Set<number>>(new Set());
    const [isUpdatingBlock, setIsUpdatingBlock] = useState(false);

    useEffect(() => {
        const loadSessionAndOwnerInns = async () => {
            try {
                const rawSession = await SecureStore.getItemAsync("userSession");
                if (!rawSession) return;

                const session = JSON.parse(rawSession);
                const currentUser = session?.user || session;
                const resolvedId = currentUser?.id ?? currentUser?.user_id ?? currentUser?.userId;
                const role = String(currentUser?.role ?? currentUser?.type ?? session?.role ?? "").toLowerCase();

                const hasInnkeeperRole =
                    role === "innkeeper" ||
                    role === "posadero" ||
                    role === "owner" ||
                    currentUser?.is_innkeeper === true;

                setIsInnkeeper(hasInnkeeperRole);

                if (resolvedId) {
                    const numericUserId = Number(resolvedId);
                    setCurrentUserId(numericUserId);

                    const innsResponse = await api.get("/inns");
                    const allInns: any[] = Array.isArray(innsResponse.data?.data)
                        ? innsResponse.data.data
                        : Array.isArray(innsResponse.data)
                            ? innsResponse.data
                            : [];

                    const ownedIds = new Set<number>(
                        allInns
                            .filter((inn: any) => Number(inn.user_id) === numericUserId)
                            .map((inn: any) => Number(inn.id))
                    );
                    setOwnerInnIds(ownedIds);
                }
            } catch (error) {
                console.error("Error loading session or owner inns:", error);
            }
        };

        loadSessionAndOwnerInns();
    }, []);

    useEffect(() => {
        const fetchVehicleDetails = async () => {
            if (!vehicleId) return;
            try {
                const response = await api.get(`/vehicles/${vehicleId}`);
                if (response.data.success) {
                    setVehicle(response.data.data);
                }
            } catch (error) {
                console.error("Error loading vehicle details:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchVehicleDetails();
    }, [vehicleId]);

    const blockValue = normalizeBlockFlag(vehicle?.block);
    const isBlocked = blockValue === 1;
    const normalizedStatus = String(vehicle?.status ?? "").trim().toLowerCase();
    const isUnavailable =
        isBlocked ||
        normalizedStatus === "unavailable" ||
        normalizedStatus === "rented" ||
        normalizedStatus === "reserved" ||
        normalizedStatus === "blocked" ||
        normalizedStatus === "0";
    const vehicleOwnerId = vehicle?.user_id;
    const canManageBlock =
        Boolean(vehicle) &&
        isInnkeeper &&
        currentUserId !== null &&
        (vehicleOwnerId !== undefined
            ? Number(vehicleOwnerId) === Number(currentUserId)
            : ownerInnIds.has(Number(vehicle?.inn_id)));

    const handleToggleBlockVehicle = async () => {
        if (!vehicleId || !currentUserId || isUpdatingBlock) return;

        const actionTitle = isBlocked ? "Desbloquear vehículo" : "Bloquear vehículo";
        const actionMessage = isBlocked
            ? "¿Deseas desbloquear este vehículo?"
            : "¿Deseas bloquear este vehículo?";
        const confirmLabel = isBlocked ? "Desbloquear" : "Bloquear";

        Alert.alert(actionTitle, actionMessage, [
            { text: "Cancelar", style: "cancel" },
            {
                text: confirmLabel,
                style: isBlocked ? "default" : "destructive",
                onPress: async () => {
                    setIsUpdatingBlock(true);
                    try {
                        const nextBlockValue = isBlocked ? 0 : 1;
                        const response = isBlocked
                            ? await api.patch(`/vehicles/${vehicleId}/unblock`, { user_id: currentUserId })
                            : await api.patch(`/vehicles/${vehicleId}/block`, { user_id: currentUserId });

                        if (response.data?.success) {
                            setVehicle((prev) =>
                                prev ? { ...prev, block: nextBlockValue } : prev
                            );
                            Alert.alert(
                                "Listo",
                                isBlocked
                                    ? "El vehículo fue desbloqueado correctamente."
                                    : "El vehículo fue bloqueado correctamente."
                            );
                        } else {
                            Alert.alert(
                                "Aviso",
                                response.data?.message ||
                                (isBlocked
                                    ? "No se pudo desbloquear el vehículo."
                                    : "No se pudo bloquear el vehículo.")
                            );
                        }
                    } catch (error: any) {
                        console.error("Error updating vehicle block status:", error);
                        const message =
                            error?.response?.data?.message ||
                            error?.response?.data?.error ||
                            (isBlocked
                                ? "Ocurrió un error al desbloquear el vehículo."
                                : "Ocurrió un error al bloquear el vehículo.");
                        Alert.alert("Error", message);
                    } finally {
                        setIsUpdatingBlock(false);
                    }
                },
            },
        ]);
    };

    if (isLoading) {
        return (
            <View style={DetailsStyles.General}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    if (!vehicle) {
        return (
            <View style={DetailsStyles.General}>
                <TouchableOpacity style={FormStyles.cancelButton} onPress={router.back}>
                    <Text style={FormStyles.cancelButtonText}>Back</Text>
                </TouchableOpacity>
                <Text style={DetailsStyles.detailMeta}>Vehicle ID Not Found</Text>
            </View>
        );
    }

    return (
        <View style={DetailsStyles.General}>
            <TouchableOpacity style={FormStyles.cancelButton} onPress={router.back}>
                <Text style={FormStyles.cancelButtonText}>Back</Text>
            </TouchableOpacity>

            <View style={DetailsStyles.detailHeaderRow}>
                <Text style={DetailsStyles.Title}>{vehicle.brand} {vehicle.model}</Text>
            </View>

            <Image source={{ uri: vehicle.image_url }} style={DetailsStyles.Image} />
            <Text style={DetailsStyles.detailMeta}>{vehicle.description}</Text>
            <Text style={DetailsStyles.detailMeta}>ID: {vehicle.id}</Text>
            <Text style={DetailsStyles.detailMeta}>Type: {vehicle.type}</Text>
            <Text style={DetailsStyles.detailMeta}>Year: {vehicle.year}</Text>
            <Text style={DetailsStyles.detailMeta}>Plate: {vehicle.registration_plate}</Text>
            <Text style={DetailsStyles.detailMeta}>Price: ${vehicle.price}</Text>
            <Text style={DetailsStyles.detailMeta}>Capacity: {vehicle.capacity} passengers</Text>
            <Text style={DetailsStyles.detailMeta}>Inn ID: {vehicle.inn_id}</Text>
            <Text style={DetailsStyles.detailMeta}>Status: {vehicle.status}</Text>
            <Text style={DetailsStyles.detailMeta}>Block: {blockValue}</Text>

            <ReserveButton
                assetType="vehicle"
                asset={vehicle}
                label={isUnavailable ? "Vehículo no disponible" : "Reservar vehículo"}
                disabled={isUnavailable}
            />

            {canManageBlock && (
                <TouchableOpacity
                    style={[
                        isBlocked ? AdminStyles.approveButton : AdminStyles.rejectButton,
                        DetailsStyles.blockActionSpacing,
                        isUpdatingBlock && FormStyles.buttonDisabled,
                    ]}
                    onPress={handleToggleBlockVehicle}
                    disabled={isUpdatingBlock}
                >
                    <Text style={FormStyles.buttonText}>
                        {isUpdatingBlock
                            ? isBlocked
                                ? "Desbloqueando..."
                                : "Bloqueando..."
                            : isBlocked
                                ? "Desbloquear vehículo"
                                : "Bloquear vehículo"}
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );
}