// Resumen: Actualiza ReservationReportScreen para reutilizar ImageModal en la vista ampliada del comprobante, manteniendo los formatos legibles y los estilos del tema.
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Image } from "expo-image";
import { ImageModal } from "@/components/image-modal";
import { ReservedAssetSummary } from "@/components/reserved-asset-summary";
import { Colors } from "@/constants/colors";
import { AdminStyles, FormStyles } from "@/constants/global-styles";
import { SPACING } from "@/constants/theme";
import api from "@/services/axios";
import { ReservationItem } from "@/types/reservation";

const SUPABASE_BUCKET =
    process.env.EXPO_PUBLIC_SUPABASE_BUCKET || "VenMedia";

const PAYMENT_METHOD_LABELS: Record<string, string> = {
    mobile_payment: "Pago Móvil",
    bank_transfer: "Transferencia",
    binance: "Binance",
    paypal: "PayPal",
    zelle: "Zelle",
    zinli: "Zinli",
};

const STATUS_LABELS: Record<string, string> = {
    Pending: "Pendiente",
    Confirmed: "Confirmada",
    Cancelled: "Cancelada",
};

const ASSET_TYPE_LABELS: Record<string, string> = {
    inn: "Posada",
    room: "Habitación",
    vehicle: "Vehículo",
};

function formatDateDdMmYyyy(rawDate: string | null | undefined): string {
    if (!rawDate) return "Sin fecha";
    const match = String(rawDate).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
        return `${match[3]}/${match[2]}/${match[1]}`;
    }
    return String(rawDate);
}

function formatPaymentMethod(method: string | null | undefined): string {
    if (!method || !method.trim()) return "No especificado";
    const normalized = method.trim().toLowerCase();
    if (PAYMENT_METHOD_LABELS[normalized]) {
        return PAYMENT_METHOD_LABELS[normalized];
    }
    const clean = normalized.replace(/_/g, " ");
    return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function resolveReceiptUri(receiptPath: string | null | undefined): string | null {
    if (!receiptPath || typeof receiptPath !== "string") return null;
    const trimmed = receiptPath.trim();
    if (!trimmed) return null;

    if (/^https?:\/\//i.test(trimmed)) {
        return trimmed;
    }

    const baseUrl = String(api.defaults.baseURL || "").replace(/\/api\/?$/, "");
    const cleanPath = trimmed.replace(/^\/+/, "");

    if (process.env.EXPO_PUBLIC_SUPABASE_URL) {
        const supaBase = String(process.env.EXPO_PUBLIC_SUPABASE_URL).replace(/\/$/, "");
        return `${supaBase}/storage/v1/object/public/${SUPABASE_BUCKET}/${encodeURI(cleanPath)}`;
    }

    if (baseUrl) {
        return `${baseUrl}/storage/v1/object/public/${SUPABASE_BUCKET}/${encodeURI(cleanPath)}`;
    }

    return null;
}

export default function ReservationReportScreen() {
    const params = useLocalSearchParams<{
        reservationId?: string;
        reservationSnapshot?: string;
    }>();

    const [reservation, setReservation] = useState<ReservationItem | null>(null);
    const [receiptUri, setReceiptUri] = useState<string | null>(null);
    const [expandedReceipt, setExpandedReceipt] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadReportData() {
            try {
                let loadedReservation: ReservationItem | null = null;

                if (typeof params.reservationSnapshot === "string" && params.reservationSnapshot.length > 0) {
                    const parsed = JSON.parse(params.reservationSnapshot) as ReservationItem;
                    loadedReservation = parsed;
                    setReservation(parsed);
                    setReceiptUri(resolveReceiptUri(parsed?.receipt_path));
                }

                const numericId = Number(params.reservationId || loadedReservation?.id || 0);
                if (numericId > 0) {
                    if (!loadedReservation) {
                        const response = await api.get(`/reservations/${numericId}`);
                        const data = response.data?.data ?? response.data ?? null;
                        loadedReservation = data;
                        setReservation(data);
                        setReceiptUri(resolveReceiptUri(data?.receipt_path));
                    }

                    try {
                        const mediaRes = await api.get(`/media/payments/${numericId}`);
                        const mediaData = mediaRes.data?.data ?? null;
                        if (mediaData?.public_url) {
                            setReceiptUri(String(mediaData.public_url));
                        } else if (mediaData?.receipt_path) {
                            setReceiptUri(resolveReceiptUri(String(mediaData.receipt_path)));
                        }
                    } catch {
                    }
                }
            } catch (error) {
                console.error("Error al cargar el reporte de reservación:", error);
                Alert.alert("Error", "No se pudo cargar el reporte de la reservación");
            } finally {
                setLoading(false);
            }
        }

        loadReportData();
    }, [params.reservationId, params.reservationSnapshot]);

    const displayReceiptUri = useMemo(
        () => receiptUri || resolveReceiptUri(reservation?.receipt_path),
        [receiptUri, reservation?.receipt_path]
    );

    if (loading) {
        return (
            <View style={AdminStyles.loadingScreen}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    if (!reservation) {
        return (
            <View style={AdminStyles.loadingScreen}>
                <Text style={AdminStyles.reservationMeta}>
                    No se encontró la información de la reservación.
                </Text>
                <TouchableOpacity style={FormStyles.button} onPress={() => router.back()}>
                    <Text style={FormStyles.buttonText}>Volver</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const statusLabel = STATUS_LABELS[reservation.status] || reservation.status;
    const assetTypeLabel =
        ASSET_TYPE_LABELS[reservation.reservation_type] || reservation.reservation_type;
    const formattedStart = formatDateDdMmYyyy(reservation.start_date);
    const formattedEnd = formatDateDdMmYyyy(reservation.end_date);
    const paymentLabel = formatPaymentMethod(reservation.payment_method);

    return (
        <>
            <ScrollView
                style={[FormStyles.keyboardAvoid, FormStyles.screenBody]}
                contentContainerStyle={{ paddingBottom: SPACING.xl * 4 }}
            >
                <Text style={FormStyles.title}>Reporte de Solicitud #{reservation.id}</Text>

                <View style={AdminStyles.reservationCard}>
                    <Text style={AdminStyles.reservationTitle}>Resumen de la Reserva</Text>
                    <Text style={AdminStyles.reservationMeta}>Estado: {statusLabel}</Text>
                    <Text style={AdminStyles.reservationMeta}>Tipo: {assetTypeLabel}</Text>
                    <Text style={AdminStyles.reservationMeta}>Usuario solicitante: #{reservation.user_id}</Text>
                    <Text style={AdminStyles.reservationMeta}>
                        Período: {formattedStart} al {formattedEnd}
                    </Text>
                    <Text style={AdminStyles.reservationMeta}>
                        Total a pagar: ${Number(reservation.total_amount || 0).toFixed(2)}
                    </Text>
                    <Text style={AdminStyles.reservationMeta}>
                        Forma de pago: {paymentLabel}
                    </Text>
                    <Text style={AdminStyles.reservationMeta}>
                        Referencia: {reservation.reference_code || "Sin referencia"}
                    </Text>

                    {displayReceiptUri ? (
                        <TouchableOpacity
                            activeOpacity={0.85}
                            style={{ marginTop: SPACING.sm }}
                            onPress={() => setExpandedReceipt(true)}
                        >
                            <Image
                                source={{ uri: displayReceiptUri }}
                                style={{ width: "100%", height: 220, borderRadius: 8 }}
                                contentFit="contain"
                            />
                            <Text style={AdminStyles.reservationMeta}>Toca para ampliar</Text>
                        </TouchableOpacity>
                    ) : null}
                </View>

                <ReservedAssetSummary reservation={reservation} />

                <TouchableOpacity
                    style={[FormStyles.button, FormStyles.buttonDisabled]}
                    disabled
                >
                    <Text style={FormStyles.buttonText}>Comprobante PDF (próximamente)</Text>
                </TouchableOpacity>
            </ScrollView>

            <ImageModal
                visible={expandedReceipt && Boolean(displayReceiptUri)}
                uri={displayReceiptUri}
                title={`Comprobante de pago — Solicitud #${reservation.id}`}
                subtitle={`${assetTypeLabel} · ${paymentLabel}`}
                onClose={() => setExpandedReceipt(false)}
            />
        </>
    );
}