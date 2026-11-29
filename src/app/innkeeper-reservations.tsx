// Resumen: Ajusta loadReservations en innkeeper-reservations.tsx para manejar respuestas 404 de /reservations sin romper la pantalla y mostrar mensajes claros ante fallos del servidor.
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    RefreshControl,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import * as SecureStore from "expo-secure-store";
import { stylesl } from "@/constants/global-styles";
import api from "@/services/axios";
import { ReservationItem, ReservationStatus } from "@/types/reservation";

export default function InnkeeperReservationsScreen() {
    const [reservations, setReservations] = useState<ReservationItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [updatingId, setUpdatingId] = useState<number | null>(null);
    const [filterStatus, setFilterStatus] = useState<"ALL" | ReservationStatus>("Pending");

    const loadReservations = useCallback(async (isPullToRefresh = false) => {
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
                setReservations([]);
                return;
            }

            let ownerId: number | null = null;
            if (rawSession) {
                const session = JSON.parse(rawSession);
                const currentUser = session?.user || session;
                const resolvedId =
                    currentUser?.id ?? currentUser?.user_id ?? currentUser?.userId;
                if (resolvedId) {
                    ownerId = Number(resolvedId);
                }
            }

            let rawReservations: ReservationItem[] = [];
            try {
                const resResponse = await api.get("/reservations", {
                    params: ownerId ? { owner_id: ownerId } : undefined,
                });
                rawReservations = Array.isArray(resResponse.data?.data)
                    ? resResponse.data.data
                    : Array.isArray(resResponse.data)
                        ? resResponse.data
                        : [];
            } catch (resError: any) {
                if (resError?.response?.status === 404) {
                    rawReservations = [];
                } else {
                    throw resError;
                }
            }

            const [innsResponse, roomsResponse, vehiclesResponse] = await Promise.all([
                api.get("/inns").catch(() => ({ data: [] })),
                api.get("/rooms").catch(() => ({ data: [] })),
                api.get("/vehicles").catch(() => ({ data: [] })),
            ]);

            const innsList: any[] = Array.isArray(innsResponse.data?.data)
                ? innsResponse.data.data
                : Array.isArray(innsResponse.data)
                    ? innsResponse.data
                    : [];

            const roomsList: any[] = Array.isArray(roomsResponse.data?.data)
                ? roomsResponse.data.data
                : Array.isArray(roomsResponse.data)
                    ? roomsResponse.data
                    : [];

            const vehiclesList: any[] = Array.isArray(vehiclesResponse.data?.data)
                ? vehiclesResponse.data.data
                : Array.isArray(vehiclesResponse.data)
                    ? vehiclesResponse.data
                    : [];

            const ownedInnIds = new Set<number>(
                ownerId
                    ? innsList
                        .filter((inn) => Number(inn.user_id) === ownerId)
                        .map((inn) => Number(inn.id))
                    : []
            );

            const ownedRoomIds = new Set<number>(
                roomsList
                    .filter(
                        (room) =>
                            ownedInnIds.has(Number(room.inn_id)) ||
                            (ownerId && Number(room.user_id) === ownerId)
                    )
                    .map((room) => Number(room.id))
            );

            const ownedVehicleIds = new Set<number>(
                vehiclesList
                    .filter(
                        (veh) =>
                            ownedInnIds.has(Number(veh.inn_id)) ||
                            (ownerId && Number(veh.user_id) === ownerId)
                    )
                    .map((veh) => Number(veh.id))
            );

            const filteredForOwner =
                ownedInnIds.size > 0 || ownedRoomIds.size > 0 || ownedVehicleIds.size > 0
                    ? rawReservations.filter((item) => {
                        if (item.reservation_type === "inn" && item.inn_id) {
                            return ownedInnIds.has(Number(item.inn_id));
                        }
                        if (item.reservation_type === "room" && item.room_id) {
                            return ownedRoomIds.has(Number(item.room_id));
                        }
                        if (item.reservation_type === "vehicle" && item.vehicle_id) {
                            return ownedVehicleIds.has(Number(item.vehicle_id));
                        }
                        return false;
                    })
                    : rawReservations;

            setReservations(filteredForOwner);
        } catch (error: any) {
            console.error("Error cargando reservas del posadero:", error);
            const msg =
                error?.response?.data?.message ||
                "No se pudieron cargar las reservaciones";
            Alert.alert("Error", msg);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadReservations(false);
    }, [loadReservations]);

    const handleChangeStatus = (
        reservation: ReservationItem,
        nextStatus: "Confirmed" | "Cancelled"
    ) => {
        if (updatingId === reservation.id) return;

        const isConfirm = nextStatus === "Confirmed";
        Alert.alert(
            isConfirm ? "Confirmar reservación" : "Cancelar reservación",
            isConfirm
                ? `¿Confirmas que el pago de la reserva #${reservation.id} fue verificado?`
                : `¿Deseas cancelar la reserva #${reservation.id}?`,
            [
                { text: "Volver", style: "cancel" },
                {
                    text: isConfirm ? "Aprobar pago" : "Rechazar / Cancelar",
                    style: isConfirm ? "default" : "destructive",
                    onPress: async () => {
                        setUpdatingId(reservation.id);
                        try {
                            const response = await api.patch(
                                `/reservations/${reservation.id}/status`,
                                { status: nextStatus }
                            );

                            if (
                                response.data?.success ||
                                response.status === 200 ||
                                response.status === 204
                            ) {
                                setReservations((prev) =>
                                    prev.map((item) =>
                                        item.id === reservation.id
                                            ? { ...item, status: nextStatus }
                                            : item
                                    )
                                );
                                Alert.alert(
                                    "Listo",
                                    isConfirm
                                        ? "Reservación marcada como Confirmed."
                                        : "Reservación marcada como Cancelled."
                                );
                            } else {
                                Alert.alert(
                                    "Aviso",
                                    response.data?.message ||
                                    "No se pudo actualizar el estado de la reserva."
                                );
                            }
                        } catch (error: any) {
                            console.error("Error actualizando estado de reserva:", error);
                            const msg =
                                error?.response?.data?.message ||
                                error?.response?.data?.error ||
                                "Ocurrió un error al actualizar la reservación.";
                            Alert.alert("Error", msg);
                        } finally {
                            setUpdatingId(null);
                        }
                    },
                },
            ]
        );
    };

    const visibleReservations =
        filterStatus === "ALL"
            ? reservations
            : reservations.filter((item) => item.status === filterStatus);

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <ScrollView
            style={{ flex: 1, width: "100%" }}
            contentContainerStyle={{
                flexGrow: 1,
                width: "100%",
                paddingBottom: 140,
            }}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={() => loadReservations(true)}
                />
            }
        >
            <Text style={stylesl.title}>Reservaciones del Posadero</Text>

            <View
                style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    gap: 8,
                    marginBottom: 12,
                }}
            >
                {(["Pending", "Confirmed", "Cancelled", "ALL"] as const).map((tab) => {
                    const active = filterStatus === tab;
                    const label =
                        tab === "ALL"
                            ? "Todas"
                            : tab === "Pending"
                                ? "Pendientes"
                                : tab === "Confirmed"
                                    ? "Confirmadas"
                                    : "Canceladas";
                    return (
                        <TouchableOpacity
                            key={tab}
                            style={[
                                stylesl.button,
                                { flex: 1, paddingVertical: 8, opacity: active ? 1 : 0.65 },
                            ]}
                            onPress={() => setFilterStatus(tab)}
                        >
                            <Text style={stylesl.buttonText}>{label}</Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {visibleReservations.length === 0 ? (
                <View style={[stylesl.input, { height: "auto", paddingVertical: 16 }]}>
                    <Text>No hay reservaciones en este filtro.</Text>
                </View>
            ) : (
                visibleReservations.map((item) => {
                    const isBusy = updatingId === item.id;
                    const targetLabel =
                        item.reservation_type === "inn"
                            ? `Posada #${item.inn_id}`
                            : item.reservation_type === "room"
                                ? `Habitación #${item.room_id}`
                                : `Vehículo #${item.vehicle_id}`;

                    return (
                        <View
                            key={item.id}
                            style={[
                                stylesl.input,
                                { height: "auto", paddingVertical: 12, marginBottom: 12 },
                            ]}
                        >
                            <Text style={{ fontWeight: "bold" }}>
                                Reserva #{item.id} — {targetLabel}
                            </Text>
                            <Text>Estado: {item.status}</Text>
                            <Text>
                                Fechas: {item.start_date} a {item.end_date}
                            </Text>
                            <Text>Monto total: ${Number(item.total_amount || 0).toFixed(2)}</Text>
                            <Text>Método de pago: {item.payment_method || "No especificado"}</Text>
                            <Text>Referencia: {item.reference_code || "Sin referencia"}</Text>
                            {item.receipt_path ? (
                                <Text>Comprobante: {item.receipt_path}</Text>
                            ) : null}

                            {item.status === "Pending" && (
                                <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
                                    <TouchableOpacity
                                        style={[
                                            stylesl.button,
                                            {
                                                flex: 1,
                                                backgroundColor: "#15803d",
                                                opacity: isBusy ? 0.6 : 1,
                                            },
                                        ]}
                                        disabled={isBusy}
                                        onPress={() => handleChangeStatus(item, "Confirmed")}
                                    >
                                        <Text style={stylesl.buttonText}>
                                            {isBusy ? "Actualizando..." : "Confirmar"}
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[
                                            stylesl.button,
                                            {
                                                flex: 1,
                                                backgroundColor: "#b91c1c",
                                                opacity: isBusy ? 0.6 : 1,
                                            },
                                        ]}
                                        disabled={isBusy}
                                        onPress={() => handleChangeStatus(item, "Cancelled")}
                                    >
                                        <Text style={stylesl.buttonText}>
                                            {isBusy ? "Actualizando..." : "Cancelar"}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                    );
                })
            )}
        </ScrollView>
    );
}