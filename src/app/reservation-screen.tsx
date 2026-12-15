// Resumen: Integra react-native-calendars en reservation-screen.tsx para seleccionar fecha de inicio y fin visualmente, resaltando el rango y calculando días y monto automáticamente.
import { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { Calendar, DateData } from "react-native-calendars";
import { router, useLocalSearchParams } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { stylesl } from "@/constants/global-styles";
import api from "@/services/axios";
import {
    AssetSnapshot,
    AssetType,
    PaymentMethod,
    ReservationStatus,
} from "@/types/reservation";

function addDaysIso(isoDate: string, daysToAdd: number): string {
    const base = new Date(`${isoDate.trim()}T12:00:00`);
    if (Number.isNaN(base.getTime())) return isoDate;
    const next = new Date(base.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
    const year = next.getFullYear();
    const month = String(next.getMonth() + 1).padStart(2, "0");
    const day = String(next.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function parseDaysBetween(startStr: string, endStr: string): number {
    const start = new Date(`${startStr.trim()}T00:00:00Z`);
    const end = new Date(`${endStr.trim()}T00:00:00Z`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return 1;
    }
    const diffMs = end.getTime() - start.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 1;
}

export default function ReservationScreen() {
    const params = useLocalSearchParams<{
        assetType?: string;
        assetId?: string;
        assetSnapshot?: string;
    }>();

    const [currentUserId, setCurrentUserId] = useState<number | null>(null);
    const [snapshot, setSnapshot] = useState<AssetSnapshot | null>(null);
    const [startDate, setStartDate] = useState("2026-12-01");
    const [endDate, setEndDate] = useState("2026-12-02");
    const [pickingField, setPickingField] = useState<"start" | "end" | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("mobile_payment");
    const [referenceCode, setReferenceCode] = useState("");
    const [receiptPath, setReceiptPath] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const resolvedAssetType: AssetType = useMemo(() => {
        const rawType = String(
            params.assetType || snapshot?.reservation_type || "inn"
        ).toLowerCase();
        if (rawType === "room" || rawType === "vehicle" || rawType === "inn") {
            return rawType;
        }
        return "inn";
    }, [params.assetType, snapshot?.reservation_type]);

    useEffect(() => {
        async function loadSessionAndParams() {
            try {
                const rawSession = await SecureStore.getItemAsync("userSession");
                if (rawSession) {
                    const parsed = JSON.parse(rawSession);
                    const userObj = parsed?.user || parsed;
                    const rawId =
                        userObj?.id ?? userObj?.user_id ?? userObj?.userId;
                    if (rawId !== undefined && rawId !== null && String(rawId).trim() !== "") {
                        setCurrentUserId(Number(rawId));
                    }
                }
            } catch (error) {
                console.error("Error leyendo userSession en reservation-screen:", error);
            }

            if (typeof params.assetSnapshot === "string" && params.assetSnapshot.length > 0) {
                try {
                    const parsedSnapshot = JSON.parse(params.assetSnapshot) as AssetSnapshot;
                    setSnapshot(parsedSnapshot);
                } catch (error) {
                    console.error("Error parseando assetSnapshot:", error);
                }
            }
        }

        loadSessionAndParams();
    }, [params.assetSnapshot]);

    const resolvedAssetId = useMemo(() => {
        const fromParams = Number(params.assetId || 0);
        if (fromParams > 0) return fromParams;
        const fromSnap = Number(snapshot?.id || 0);
        return fromSnap > 0 ? fromSnap : 0;
    }, [params.assetId, snapshot?.id]);

    const unitPrice = useMemo(() => {
        const rawPrice = Number(snapshot?.price ?? 0);
        return Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : 0;
    }, [snapshot?.price]);

    const totalDays = useMemo(
        () => parseDaysBetween(startDate, endDate),
        [startDate, endDate]
    );

    const totalAmount = useMemo(
        () => Number((unitPrice * totalDays).toFixed(2)),
        [unitPrice, totalDays]
    );

    const assetTitle = useMemo(() => {
        if (snapshot?.name) return snapshot.name;
        if (snapshot?.title) return snapshot.title;
        if (snapshot?.room_number) return `Habitación ${snapshot.room_number}`;
        const vehicleName = [snapshot?.brand, snapshot?.model].filter(Boolean).join(" ");
        if (vehicleName) return vehicleName;
        if (resolvedAssetId > 0) return `${resolvedAssetType.toUpperCase()} #${resolvedAssetId}`;
        return "Bien seleccionado";
    }, [snapshot, resolvedAssetId, resolvedAssetType]);

    const markedDates = useMemo(() => {
        const marks: Record<string, any> = {};

        if (startDate && endDate && endDate > startDate) {
            let cursor = addDaysIso(startDate, 1);
            while (cursor < endDate) {
                marks[cursor] = { color: "#fde68a", textColor: "#111827" };
                cursor = addDaysIso(cursor, 1);
            }
        }

        if (startDate) {
            marks[startDate] = {
                startingDay: true,
                color: "#b45309",
                textColor: "#ffffff",
            };
        }

        if (endDate) {
            marks[endDate] = {
                endingDay: true,
                color: "#b45309",
                textColor: "#ffffff",
            };
        }

        return marks;
    }, [startDate, endDate]);

    const handleDayPress = (day: DateData) => {
        const selected = day.dateString;

        if (pickingField === "start") {
            const nextEnd = selected >= endDate ? addDaysIso(selected, 1) : endDate;
            setStartDate(selected);
            setEndDate(nextEnd);
            setPickingField("end");
            return;
        }

        if (pickingField === "end") {
            if (selected <= startDate) {
                setStartDate(selected);
                setEndDate(addDaysIso(selected, 1));
            } else {
                setEndDate(selected);
            }
            setPickingField(null);
        }
    };

    const todayIso = useMemo(
        () => addDaysIso(new Date().toISOString().slice(0, 10), 0),
        []
    );

    const handleSubmitReservation = async () => {
        if (submitting) return;

        if (!currentUserId) {
            Alert.alert("Sesión requerida", "Inicia sesión para realizar una reservación.");
            return;
        }

        if (!resolvedAssetId) {
            Alert.alert("Bien no válido", "No se identificó el bien a reservar.");
            return;
        }

        if (!startDate.trim() || !endDate.trim()) {
            Alert.alert("Fechas requeridas", "Indica fecha de inicio y fecha de fin.");
            return;
        }

        if (endDate <= startDate) {
            Alert.alert("Rango inválido", "La fecha de fin debe ser posterior a la fecha de inicio.");
            return;
        }

        const initialStatus: ReservationStatus = "Pending";

        const payload = {
            reservation_type: resolvedAssetType,
            user_id: currentUserId,
            inn_id: resolvedAssetType === "inn" ? resolvedAssetId : null,
            room_id: resolvedAssetType === "room" ? resolvedAssetId : null,
            vehicle_id: resolvedAssetType === "vehicle" ? resolvedAssetId : null,
            start_date: startDate.trim(),
            end_date: endDate.trim(),
            payment_method: paymentMethod,
            reference_code: referenceCode.trim() || null,
            receipt_path: receiptPath.trim() || null,
            total_amount: totalAmount,
            status: initialStatus,
        };

        setSubmitting(true);
        try {
            const response = await api.post("/reservations", payload);
            const createdData = response.data?.data ?? response.data ?? {};

            const createdReservation = {
                ...payload,
                ...createdData,
                id: createdData?.id ?? Date.now(),
                status: (createdData?.status as ReservationStatus) || initialStatus,
            };

            Alert.alert(
                "Reservación enviada",
                "Tu solicitud quedó en estado Pending para revisión del posadero.",
                [
                    {
                        text: "Ver reporte",
                        onPress: () =>
                            router.replace({
                                pathname: "/reservation-report",
                                params: {
                                    reservationId: String(createdReservation.id),
                                    reservationSnapshot: JSON.stringify(createdReservation),
                                },
                            }),
                    },
                ]
            );
        } catch (error: any) {
            console.error("Error creando reservación:", error);
            const message =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                "No se pudo completar la reservación.";
            Alert.alert("Error", message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <ScrollView
            style={{ flex: 1, width: "100%" }}
            contentContainerStyle={{
                flexGrow: 1,
                width: "100%",
                paddingBottom: 140,
            }}
        >
            <Text style={stylesl.title}>Nueva Reservación</Text>

            <View style={[stylesl.input, { height: "auto", paddingVertical: 12, marginBottom: 12 }]}>
                <Text style={{ fontWeight: "bold" }}>{assetTitle}</Text>
                <Text>Tipo de bien: {resolvedAssetType}</Text>
                <Text>ID del bien: {resolvedAssetId || "No especificado"}</Text>
                <Text>Tarifa base: ${unitPrice.toFixed(2)}</Text>
                <Text>Días estimados: {totalDays}</Text>
                <Text style={{ fontWeight: "bold", marginTop: 4 }}>
                    Total estimado: ${totalAmount.toFixed(2)}
                </Text>
            </View>

            <Text style={{ marginBottom: 4 }}>Fecha de inicio</Text>
            <TouchableOpacity
                style={[stylesl.input, { justifyContent: "center", marginBottom: 10 }]}
                onPress={() =>
                    setPickingField((prev) => (prev === "start" ? null : "start"))
                }
            >
                <Text>{startDate}</Text>
            </TouchableOpacity>

            <Text style={{ marginBottom: 4 }}>Fecha de fin</Text>
            <TouchableOpacity
                style={[stylesl.input, { justifyContent: "center", marginBottom: 10 }]}
                onPress={() =>
                    setPickingField((prev) => (prev === "end" ? null : "end"))
                }
            >
                <Text>{endDate}</Text>
            </TouchableOpacity>

            {pickingField && (
                <View style={{ marginBottom: 14 }}>
                    <Text style={{ fontWeight: "600", marginBottom: 6 }}>
                        {pickingField === "start"
                            ? "Selecciona la fecha de entrada"
                            : "Selecciona la fecha de salida"}
                    </Text>
                    <Calendar
                        current={pickingField === "end" ? endDate : startDate}
                        minDate={pickingField === "end" ? addDaysIso(startDate, 1) : todayIso}
                        markingType="period"
                        markedDates={markedDates}
                        onDayPress={handleDayPress}
                    />
                </View>
            )}

            <Text style={{ marginBottom: 6 }}>Método de pago</Text>
            <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
                {(
                    [
                        { key: "mobile_payment", label: "Pago Móvil" },
                        { key: "bank_transfer", label: "Transferencia" },
                        { key: "binance", label: "Binance" },
                    ] as const
                ).map((option) => {
                    const selected = paymentMethod === option.key;
                    return (
                        <TouchableOpacity
                            key={option.key}
                            style={[
                                stylesl.button,
                                { flex: 1, paddingVertical: 8, opacity: selected ? 1 : 0.6 },
                            ]}
                            onPress={() => setPaymentMethod(option.key)}
                        >
                            <Text style={stylesl.buttonText}>{option.label}</Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            <Text style={{ marginBottom: 4 }}>Código de referencia</Text>
            <TextInput
                style={[stylesl.input, { marginBottom: 10 }]}
                value={referenceCode}
                onChangeText={setReferenceCode}
                placeholder="Ej. 00481920"
            />

            <Text style={{ marginBottom: 4 }}>Ruta o comprobante (opcional)</Text>
            <TextInput
                style={[stylesl.input, { marginBottom: 14 }]}
                value={receiptPath}
                onChangeText={setReceiptPath}
                placeholder="comprobante.jpg"
            />

            <TouchableOpacity
                style={[stylesl.button, submitting && { opacity: 0.65 }]}
                onPress={handleSubmitReservation}
                disabled={submitting}
            >
                {submitting ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={stylesl.buttonText}>Confirmar solicitud de reserva</Text>
                )}
            </TouchableOpacity>

            <TouchableOpacity
                style={[stylesl.button, { marginTop: 10, opacity: 0.8 }]}
                onPress={() => router.back()}
                disabled={submitting}
            >
                <Text style={stylesl.buttonText}>Cancelar</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}