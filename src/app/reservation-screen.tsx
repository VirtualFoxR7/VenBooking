// Resumen: Integra los 6 métodos de pago en ReservationScreen, reemplaza el campo de texto de comprobante por selector de imagen con ImagePicker y sube el comprobante a /api/media/payments tras crear la reservación.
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
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { Colors } from "@/constants/colors";
import { AdminStyles, FormStyles } from "@/constants/global-styles";
import { SPACING } from "@/constants/theme";
import api from "@/services/axios";
import {
    AssetSnapshot,
    AssetType,
    PaymentMethod,
    ReservationStatus,
} from "@/types/reservation";

interface PickedReceiptAsset {
    uri: string;
    fileName: string;
    mimeType: string;
}

const PAYMENT_METHOD_OPTIONS: { key: PaymentMethod; label: string }[] = [
    { key: "mobile_payment", label: "Pago Móvil" },
    { key: "bank_transfer", label: "Transferencia" },
    { key: "binance", label: "Binance" },
    { key: "paypal", label: "PayPal" },
    { key: "zelle", label: "Zelle" },
    { key: "zinli", label: "Zinli" },
];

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

async function uploadPaymentReceiptAsset(
    reservationId: number,
    method: PaymentMethod,
    asset: PickedReceiptAsset,
    token: string | null
): Promise<string | null> {
    const formData = new FormData();
    formData.append("reservationId", String(reservationId));
    formData.append("paymentMethod", method);
    formData.append("file", {
        uri: asset.uri,
        name: asset.fileName,
        type: asset.mimeType,
    } as unknown as Blob);

    const headers: Record<string, string> = {
        "Content-Type": "multipart/form-data",
    };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await api.post("/media/payments", formData, {
        headers,
        transformRequest: (data) => data,
    });

    if (!response.data?.success) {
        throw new Error(response.data?.message || "No se pudo subir el comprobante de pago");
    }

    return response.data?.data?.receipt_path ?? null;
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
    const [receiptAsset, setReceiptAsset] = useState<PickedReceiptAsset | null>(null);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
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
                marks[cursor] = {
                    color: Colors.secondaryContainer,
                    textColor: Colors.text,
                };
                cursor = addDaysIso(cursor, 1);
            }
        }

        if (startDate) {
            marks[startDate] = {
                startingDay: true,
                color: Colors.primary,
                textColor: Colors.onPrimary,
            };
        }

        if (endDate) {
            marks[endDate] = {
                endingDay: true,
                color: Colors.primary,
                textColor: Colors.onPrimary,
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

    const handlePickReceipt = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            Alert.alert(
                "Permiso requerido",
                "Permite el acceso a la galería para seleccionar el comprobante de pago."
            );
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsMultipleSelection: false,
            quality: 0.85,
        });

        if (!result.canceled && result.assets?.length) {
            const asset = result.assets[0];
            const mimeType = asset.mimeType || "image/jpeg";
            const ext = mimeType.split("/")[1] || "jpg";
            const fileName =
                asset.fileName || `receipt-${paymentMethod}-${Date.now()}.${ext}`;

            setReceiptAsset({
                uri: asset.uri,
                fileName,
                mimeType,
            });
        }
    };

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
            receipt_path: null,
            total_amount: totalAmount,
            status: initialStatus,
        };

        setSubmitting(true);
        setStatusMessage("Registrando reservación...");
        try {
            const response = await api.post("/reservations", payload);
            const createdData = response.data?.data ?? response.data ?? {};
            const reservationId = Number(createdData?.id ?? 0);

            let savedReceiptPath: string | null = null;
            if (receiptAsset && reservationId > 0) {
                setStatusMessage("Subiendo comprobante de pago...");
                const token = await SecureStore.getItemAsync("userToken");
                savedReceiptPath = await uploadPaymentReceiptAsset(
                    reservationId,
                    paymentMethod,
                    receiptAsset,
                    token
                );
            }

            const createdReservation = {
                ...payload,
                ...createdData,
                id: reservationId || createdData?.id || Date.now(),
                receipt_path: savedReceiptPath ?? createdData?.receipt_path ?? null,
                status: (createdData?.status as ReservationStatus) || initialStatus,
            };

            setStatusMessage(null);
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
            setStatusMessage(null);
            console.error("Error creando reservación:", error);
            const message =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                error?.message ||
                "No se pudo completar la reservación.";
            Alert.alert("Error", message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <ScrollView
            style={[FormStyles.keyboardAvoid, FormStyles.screenBody]}
            contentContainerStyle={{ paddingBottom: SPACING.xl * 4 }}
        >
            <Text style={FormStyles.title}>Nueva Reservación</Text>

            <View style={AdminStyles.reservationCard}>
                <Text style={AdminStyles.reservationTitle}>{assetTitle}</Text>
                <Text style={AdminStyles.reservationMeta}>Tipo de bien: {resolvedAssetType}</Text>
                <Text style={AdminStyles.reservationMeta}>ID del bien: {resolvedAssetId || "No especificado"}</Text>
                <Text style={AdminStyles.reservationMeta}>Tarifa base: ${unitPrice.toFixed(2)}</Text>
                <Text style={AdminStyles.reservationMeta}>Días estimados: {totalDays}</Text>
                <Text style={AdminStyles.reservationTitle}>
                    Total estimado: ${totalAmount.toFixed(2)}
                </Text>
            </View>

            <Text style={FormStyles.fieldLabel}>Fecha de inicio</Text>
            <TouchableOpacity
                style={FormStyles.input}
                onPress={() =>
                    setPickingField((prev) => (prev === "start" ? null : "start"))
                }
            >
                <Text style={AdminStyles.reservationMeta}>{startDate}</Text>
            </TouchableOpacity>

            <Text style={FormStyles.fieldLabel}>Fecha de fin</Text>
            <TouchableOpacity
                style={FormStyles.input}
                onPress={() =>
                    setPickingField((prev) => (prev === "end" ? null : "end"))
                }
            >
                <Text style={AdminStyles.reservationMeta}>{endDate}</Text>
            </TouchableOpacity>

            {pickingField && (
                <View style={AdminStyles.calendarSection}>
                    <Text style={AdminStyles.calendarHint}>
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
                        theme={{
                            backgroundColor: Colors.backgroundElement,
                            calendarBackground: Colors.backgroundElement,
                            textSectionTitleColor: Colors.textSecondary,
                            selectedDayBackgroundColor: Colors.primary,
                            selectedDayTextColor: Colors.onPrimary,
                            todayTextColor: Colors.secondary,
                            dayTextColor: Colors.text,
                            textDisabledColor: Colors.textSecondary,
                            arrowColor: Colors.primary,
                            monthTextColor: Colors.primary,
                        }}
                    />
                </View>
            )}

            <Text style={FormStyles.fieldLabel}>Método de pago</Text>
            <View style={FormStyles.roleRow}>
                {PAYMENT_METHOD_OPTIONS.map((option) => {
                    const selected = paymentMethod === option.key;
                    return (
                        <TouchableOpacity
                            key={option.key}
                            style={selected ? FormStyles.roleOptionActive : FormStyles.roleOption}
                            onPress={() => setPaymentMethod(option.key)}
                        >
                            <Text
                                style={
                                    selected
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

            <Text style={FormStyles.fieldLabel}>Código de referencia</Text>
            <TextInput
                style={FormStyles.input}
                value={referenceCode}
                onChangeText={setReferenceCode}
                placeholder="Ej. 00481920"
                placeholderTextColor={Colors.textSecondary}
            />

            <Text style={FormStyles.fieldLabel}>Comprobante de pago (opcional)</Text>
            <TouchableOpacity style={FormStyles.button} onPress={handlePickReceipt}>
                <Text style={FormStyles.buttonText}>
                    {receiptAsset ? "Cambiar comprobante" : "Seleccionar comprobante"}
                </Text>
            </TouchableOpacity>

            {receiptAsset && (
                <View style={{ marginBottom: SPACING.md }}>
                    <Image
                        source={{ uri: receiptAsset.uri }}
                        style={{ width: "100%", height: 180, borderRadius: 8, marginBottom: SPACING.xs }}
                        contentFit="cover"
                    />
                    <TouchableOpacity
                        style={FormStyles.cancelButton}
                        onPress={() => setReceiptAsset(null)}
                    >
                        <Text style={FormStyles.cancelButtonText}>Quitar comprobante</Text>
                    </TouchableOpacity>
                </View>
            )}

            <TouchableOpacity
                style={[FormStyles.button, submitting && FormStyles.buttonDisabled]}
                onPress={handleSubmitReservation}
                disabled={submitting}
            >
                {submitting ? (
                    <ActivityIndicator color={Colors.onPrimary} />
                ) : (
                    <Text style={FormStyles.buttonText}>Confirmar solicitud de reserva</Text>
                )}
            </TouchableOpacity>

            {submitting && statusMessage && (
                <Text style={AdminStyles.reservationMeta}>{statusMessage}</Text>
            )}

            <TouchableOpacity
                style={FormStyles.cancelButton}
                onPress={() => router.back()}
                disabled={submitting}
            >
                <Text style={FormStyles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}