// Resumen: Actualiza el botón de retroceso en RoomDetails a "Atrás" alineado a la izquierda con DetailsStyles.backButton y FormStyles.cancelButtonText.
import { AdminStyles, DetailsStyles, FormStyles } from "@/constants/global-styles";
import { Colors } from "@/constants/colors";
import api from "@/services/axios";
import { RoomData } from "@/types/room";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from "react-native";
import { ReserveButton } from "@/components/reserve-button";

export default function RoomDetails() {
    const { id } = useLocalSearchParams();
    const roomId = Array.isArray(id) ? id[0] : id;

    const [room, setRoom] = useState<RoomData | null>(null);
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
        const fetchRoomDetails = async () => {
            if (!roomId) return;
            try {
                const response = await api.get(`/rooms/${roomId}`);
                if (response.data.success) {
                    setRoom(response.data.data);
                }
            } catch (error) {
                console.error("Error loading room details:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchRoomDetails();
    }, [roomId]);

    const isBlocked = Number((room as any)?.block) === 1;
    const isUnavailable = isBlocked || Number((room as any)?.status) === 0;
    const roomOwnerId = (room as any)?.user_id;
    const canManageBlock =
        Boolean(room) &&
        isInnkeeper &&
        currentUserId !== null &&
        (roomOwnerId !== undefined
            ? Number(roomOwnerId) === Number(currentUserId)
            : ownerInnIds.has(Number(room?.inn_id)));

    const handleToggleBlockRoom = async () => {
        if (!roomId || !currentUserId || isUpdatingBlock) return;

        const actionTitle = isBlocked ? "Desbloquear habitación" : "Bloquear habitación";
        const actionMessage = isBlocked
            ? "¿Deseas desbloquear esta habitación?"
            : "¿Deseas bloquear esta habitación?";
        const confirmLabel = isBlocked ? "Desbloquear" : "Bloquear";

        Alert.alert(actionTitle, actionMessage, [
            { text: "Cancelar", style: "cancel" },
            {
                text: confirmLabel,
                style: isBlocked ? "default" : "destructive",
                onPress: async () => {
                    setIsUpdatingBlock(true);
                    try {
                        const response = isBlocked
                            ? await api.patch(`/rooms/${roomId}/unblock`, { user_id: currentUserId })
                            : await api.delete(`/rooms/${roomId}`, { data: { user_id: currentUserId } });

                        if (response.data?.success) {
                            setRoom((prev) =>
                                prev ? ({ ...prev, block: isBlocked ? 0 : 1 } as RoomData) : prev
                            );
                            Alert.alert(
                                "Listo",
                                isBlocked
                                    ? "La habitación fue desbloqueada correctamente."
                                    : "La habitación fue bloqueada correctamente."
                            );
                        } else {
                            Alert.alert(
                                "Aviso",
                                response.data?.message ||
                                (isBlocked
                                    ? "No se pudo desbloquear la habitación."
                                    : "No se pudo bloquear la habitación.")
                            );
                        }
                    } catch (error: any) {
                        console.error("Error updating room block status:", error);
                        const message =
                            error?.response?.data?.message ||
                            error?.response?.data?.error ||
                            (isBlocked
                                ? "Ocurrió un error al desbloquear la habitación."
                                : "Ocurrió un error al bloquear la habitación.");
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

    if (!room) {
        return (
            <View style={DetailsStyles.General}>
                <TouchableOpacity style={DetailsStyles.backButton} onPress={router.back}>
                    <Text style={FormStyles.cancelButtonText}>Atrás</Text>
                </TouchableOpacity>
                <Text style={DetailsStyles.detailMeta}>Room ID Not Found</Text>
            </View>
        );
    }

    return (
        <View style={DetailsStyles.General}>
            <TouchableOpacity style={DetailsStyles.backButton} onPress={router.back}>
                <Text style={DetailsStyles.backButtonText}>Atrás</Text>
            </TouchableOpacity>

            <View style={DetailsStyles.detailHeaderRow}>
                <Text style={DetailsStyles.Title}>Room {room.room_number}</Text>
            </View>

            <Image source={{ uri: room.image_url }} style={DetailsStyles.Image} />
            <Text style={DetailsStyles.detailMeta}>{room.description}</Text>
            <Text style={DetailsStyles.detailMeta}>ID: {room.id}</Text>
            <Text style={DetailsStyles.detailMeta}>Type: {room.type}</Text>
            <Text style={DetailsStyles.detailMeta}>Quality: {room.quality}</Text>
            <Text style={DetailsStyles.detailMeta}>Price: ${room.price}</Text>
            <Text style={DetailsStyles.detailMeta}>Capacity: {room.capacity} persons</Text>
            <Text style={DetailsStyles.detailMeta}>Inn ID: {room.inn_id}</Text>
            <Text style={DetailsStyles.detailMeta}>Status: {room.status}</Text>
            <Text style={DetailsStyles.detailMeta}>Block: {room.block}</Text>

            <ReserveButton
                assetType="room"
                asset={room}
                label={isUnavailable ? "Habitación no disponible" : "Reservar habitación"}
                disabled={isUnavailable}
            />

            {canManageBlock && (
                <TouchableOpacity
                    style={[
                        isBlocked ? AdminStyles.approveButton : AdminStyles.rejectButton,
                        DetailsStyles.blockActionSpacing,
                        isUpdatingBlock && FormStyles.buttonDisabled,
                    ]}
                    onPress={handleToggleBlockRoom}
                    disabled={isUpdatingBlock}
                >
                    <Text style={FormStyles.buttonText}>
                        {isUpdatingBlock
                            ? isBlocked
                                ? "Desbloqueando..."
                                : "Bloqueando..."
                            : isBlocked
                                ? "Desbloquear habitación"
                                : "Bloquear habitación"}
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );
}