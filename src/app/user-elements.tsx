// Resumen: Lista los bienes del posadero actual agrupados en secciones con FlatList verticales e importa ElementRecord desde @/types/elements.
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Pressable,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { stylesl } from "@/constants/global-styles";
import api from "@/services/axios";
import { ElementRecord } from "@/types/element-listing";

interface OwnerElementsState {
    inns: ElementRecord[];
    rooms: ElementRecord[];
    vehicles: ElementRecord[];
}

export default function UserElementsScreen() {
    const [ownerId, setOwnerId] = useState<number | null>(null);
    const [elements, setElements] = useState<OwnerElementsState>({
        inns: [],
        rooms: [],
        vehicles: [],
    });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadOwnerElements = useCallback(async (isPullToRefresh = false) => {
        if (isPullToRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        try {
            const [rawSession, storedToken] = await Promise.all([
                SecureStore.getItemAsync("userSession"),
                SecureStore.getItemAsync("userToken"),
            ]);

            if (!rawSession && !storedToken) {
                setOwnerId(null);
                setElements({ inns: [], rooms: [], vehicles: [] });
                return;
            }

            let resolvedOwnerId: number | null = null;
            if (rawSession) {
                const parsed = JSON.parse(rawSession);
                const currentUser = parsed?.user || parsed;
                const rawId =
                    currentUser?.id ?? currentUser?.user_id ?? currentUser?.userId;
                if (rawId !== undefined && rawId !== null && String(rawId).trim() !== "") {
                    resolvedOwnerId = Number(rawId);
                }
            }

            setOwnerId(resolvedOwnerId);

            if (!resolvedOwnerId) {
                setElements({ inns: [], rooms: [], vehicles: [] });
                return;
            }

            const [innsRes, roomsRes, vehiclesRes] = await Promise.all([
                api.get("/inns"),
                api.get("/rooms"),
                api.get("/vehicles"),
            ]);

            const allInns: ElementRecord[] = Array.isArray(innsRes.data?.data)
                ? innsRes.data.data
                : Array.isArray(innsRes.data)
                    ? innsRes.data
                    : [];

            const allRooms: ElementRecord[] = Array.isArray(roomsRes.data?.data)
                ? roomsRes.data.data
                : Array.isArray(roomsRes.data)
                    ? roomsRes.data
                    : [];

            const allVehicles: ElementRecord[] = Array.isArray(vehiclesRes.data?.data)
                ? vehiclesRes.data.data
                : Array.isArray(vehiclesRes.data)
                    ? vehiclesRes.data
                    : [];

            const ownerInns = allInns.filter(
                (inn) => Number(inn.user_id) === resolvedOwnerId
            );
            const ownerInnIds = new Set<number>(
                ownerInns.map((inn) => Number(inn.id))
            );

            const ownerRooms = allRooms.filter((room) => {
                const belongsToOwnerDirectly =
                    room.user_id !== undefined &&
                    room.user_id !== null &&
                    Number(room.user_id) === resolvedOwnerId;
                const belongsToOwnerInn =
                    room.inn_id !== undefined &&
                    room.inn_id !== null &&
                    ownerInnIds.has(Number(room.inn_id));
                return belongsToOwnerDirectly || belongsToOwnerInn;
            });

            const ownerVehicles = allVehicles.filter((vehicle) => {
                const belongsToOwnerDirectly =
                    vehicle.user_id !== undefined &&
                    vehicle.user_id !== null &&
                    Number(vehicle.user_id) === resolvedOwnerId;
                const belongsToOwnerInn =
                    vehicle.inn_id !== undefined &&
                    vehicle.inn_id !== null &&
                    ownerInnIds.has(Number(vehicle.inn_id));
                return belongsToOwnerDirectly || belongsToOwnerInn;
            });

            setElements({
                inns: ownerInns,
                rooms: ownerRooms,
                vehicles: ownerVehicles,
            });
        } catch (error: any) {
            console.error("Error cargando bienes del posadero:", error);
            const message =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                "No se pudieron cargar tus bienes registrados";
            Alert.alert("Error", message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadOwnerElements(false);
    }, [loadOwnerElements]);

    const openDetails = (kind: "inn" | "room" | "vehicle", item: ElementRecord) => {
        if (kind === "inn") {
            router.push({
                pathname: "/detail-screen/inn",
                params: { id: String(item.id) },
            });
            return;
        }

        if (kind === "room") {
            router.push({
                pathname: "/detail-screen/room",
                params: { id: String(item.id) },
            });
            return;
        }

        router.push({
            pathname: "/detail-screen/vehicle",
            params: { id: String(item.id) },
        });
    };

    const renderInnItem = ({ item }: { item: ElementRecord }) => {
        const isBlocked = Number(item.block) === 1;
        return (
            <Pressable
                style={[stylesl.input, { height: "auto", paddingVertical: 10, marginBottom: 10 }]}
                onPress={() => openDetails("inn", item)}
            >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    {item.image_url ? (
                        <Image
                            source={{ uri: String(item.image_url) }}
                            style={{ width: 64, height: 64, borderRadius: 8 }}
                            contentFit="cover"
                        />
                    ) : null}
                    <View style={{ flex: 1 }}>
                        <Text style={{ fontWeight: "bold" }}>
                            {item.name || `Posada #${item.id}`}
                        </Text>
                        <Text>ID: {item.id}</Text>
                        <Text>Estado: {isBlocked ? "Bloqueada" : String(item.status ?? "Activa")}</Text>
                    </View>
                </View>
            </Pressable>
        );
    };

    const renderRoomItem = ({ item }: { item: ElementRecord }) => {
        const isBlocked = Number(item.block) === 1;
        return (
            <Pressable
                style={[stylesl.input, { height: "auto", paddingVertical: 10, marginBottom: 10 }]}
                onPress={() => openDetails("room", item)}
            >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    {item.image_url ? (
                        <Image
                            source={{ uri: String(item.image_url) }}
                            style={{ width: 64, height: 64, borderRadius: 8 }}
                            contentFit="cover"
                        />
                    ) : null}
                    <View style={{ flex: 1 }}>
                        <Text style={{ fontWeight: "bold" }}>
                            Habitación {item.room_number || `#${item.id}`}
                            {item.type ? ` — ${item.type}` : ""}
                        </Text>
                        <Text>Posada ID: {item.inn_id ?? "N/A"} | ID: {item.id}</Text>
                        {item.price !== undefined && item.price !== null ? (
                            <Text>Precio: ${Number(item.price || 0).toFixed(2)}</Text>
                        ) : null}
                        <Text>
                            Estado: {isBlocked ? "Bloqueada" : String(item.status ?? "Disponible")}
                        </Text>
                    </View>
                </View>
            </Pressable>
        );
    };

    const renderVehicleItem = ({ item }: { item: ElementRecord }) => {
        const isBlocked = Number(item.block) === 1;
        const vehicleTitle =
            [item.brand, item.model].filter(Boolean).join(" ") || `Vehículo #${item.id}`;

        return (
            <Pressable
                style={[stylesl.input, { height: "auto", paddingVertical: 10, marginBottom: 10 }]}
                onPress={() => openDetails("vehicle", item)}
            >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    {item.image_url ? (
                        <Image
                            source={{ uri: String(item.image_url) }}
                            style={{ width: 64, height: 64, borderRadius: 8 }}
                            contentFit="cover"
                        />
                    ) : null}
                    <View style={{ flex: 1 }}>
                        <Text style={{ fontWeight: "bold" }}>{vehicleTitle}</Text>
                        {item.registration_plate ? (
                            <Text>Placa: {item.registration_plate}</Text>
                        ) : null}
                        <Text>Posada ID: {item.inn_id ?? "N/A"} | ID: {item.id}</Text>
                        {item.price !== undefined && item.price !== null ? (
                            <Text>Precio: ${Number(item.price || 0).toFixed(2)}</Text>
                        ) : null}
                        <Text>
                            Estado: {isBlocked ? "Bloqueado" : String(item.status ?? "Disponible")}
                        </Text>
                    </View>
                </View>
            </Pressable>
        );
    };

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    if (!ownerId) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 16 }}>
                <Text style={{ textAlign: "center", marginBottom: 12 }}>
                    No se encontró una sesión activa de posadero.
                </Text>
                <TouchableOpacity style={stylesl.button} onPress={() => router.replace("/auth-screen")}>
                    <Text style={stylesl.buttonText}>Ir a iniciar sesión</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <FlatList
            style={{ flex: 1, width: "100%" }}
            contentContainerStyle={{
                flexGrow: 1,
                width: "100%",
                paddingBottom: 140,
            }}
            data={[{ key: "sections" }]}
            keyExtractor={(entry) => entry.key}
            refreshing={refreshing}
            onRefresh={() => loadOwnerElements(true)}
            renderItem={() => (
                <View style={{ width: "100%" }}>
                    <Text style={stylesl.title}>Mis Elementos (Posadero #{ownerId})</Text>

                    <View style={{ marginBottom: 18 }}>
                        <Text style={{ fontWeight: "bold", fontSize: 16, marginBottom: 8 }}>
                            Posadas ({elements.inns.length})
                        </Text>
                        <FlatList
                            data={elements.inns}
                            keyExtractor={(item, idx) => `inn-${item.id ?? idx}`}
                            renderItem={renderInnItem}
                            scrollEnabled={false}
                            ListEmptyComponent={
                                <Text style={{ marginBottom: 6 }}>
                                    No tienes posadas registradas aún.
                                </Text>
                            }
                        />
                    </View>

                    <View style={{ marginBottom: 18 }}>
                        <Text style={{ fontWeight: "bold", fontSize: 16, marginBottom: 8 }}>
                            Habitaciones ({elements.rooms.length})
                        </Text>
                        <FlatList
                            data={elements.rooms}
                            keyExtractor={(item, idx) => `room-${item.id ?? idx}`}
                            renderItem={renderRoomItem}
                            scrollEnabled={false}
                            ListEmptyComponent={
                                <Text style={{ marginBottom: 6 }}>
                                    No tienes habitaciones registradas en tus posadas.
                                </Text>
                            }
                        />
                    </View>

                    <View style={{ marginBottom: 18 }}>
                        <Text style={{ fontWeight: "bold", fontSize: 16, marginBottom: 8 }}>
                            Vehículos ({elements.vehicles.length})
                        </Text>
                        <FlatList
                            data={elements.vehicles}
                            keyExtractor={(item, idx) => `vehicle-${item.id ?? idx}`}
                            renderItem={renderVehicleItem}
                            scrollEnabled={false}
                            ListEmptyComponent={
                                <Text style={{ marginBottom: 6 }}>
                                    No tienes vehículos registrados en tus posadas.
                                </Text>
                            }
                        />
                    </View>
                </View>
            )}
        />
    );
}