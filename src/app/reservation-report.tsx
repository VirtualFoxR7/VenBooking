// Resumen: Migra ReservationReportScreen a AdminStyles y FormStyles usando tokens de Colors y SPACING, sin estilos en línea ni referencias a stylesl.
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ReservedAssetSummary } from "@/components/reserved-asset-summary";
import { Colors } from "@/constants/colors";
import { AdminStyles, FormStyles } from "@/constants/global-styles";
import { SPACING } from "@/constants/theme";
import api from "@/services/axios";
import { ReservationItem } from "@/types/reservation";

export default function ReservationReportScreen() {
    const params = useLocalSearchParams<{
        reservationId?: string;
        reservationSnapshot?: string;
    }>();

    const [reservation, setReservation] = useState<ReservationItem | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadReportData() {
            try {
                if (typeof params.reservationSnapshot === "string" && params.reservationSnapshot.length > 0) {
                    const parsed = JSON.parse(params.reservationSnapshot) as ReservationItem;
                    setReservation(parsed);
                    setLoading(false);
                    return;
                }

                const numericId = Number(params.reservationId || 0);
                if (!numericId) {
                    setLoading(false);
                    return;
                }

                const response = await api.get(`/reservations/${numericId}`);
                const data = response.data?.data ?? response.data ?? null;
                setReservation(data);
            } catch (error) {
                console.error("Error al cargar el reporte de reservación:", error);
                Alert.alert("Error", "No se pudo cargar el reporte de la reservación");
            } finally {
                setLoading(false);
            }
        }

        loadReportData();
    }, [params.reservationId, params.reservationSnapshot]);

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

    return (
        <ScrollView
            style={[FormStyles.keyboardAvoid, FormStyles.screenBody]}
            contentContainerStyle={{ paddingBottom: SPACING.xl * 4 }}
        >
            <Text style={FormStyles.title}>Reporte de Reservación #{reservation.id}</Text>

            <View style={AdminStyles.reservationCard}>
                <Text style={AdminStyles.reservationTitle}>Resumen de la Reserva</Text>
                <Text style={AdminStyles.reservationMeta}>Estado: {reservation.status}</Text>
                <Text style={AdminStyles.reservationMeta}>Tipo: {reservation.reservation_type}</Text>
                <Text style={AdminStyles.reservationMeta}>Usuario solicitante ID: {reservation.user_id}</Text>
                <Text style={AdminStyles.reservationMeta}>
                    Período: {reservation.start_date} a {reservation.end_date}
                </Text>
                <Text style={AdminStyles.reservationMeta}>
                    Monto total: ${Number(reservation.total_amount || 0).toFixed(2)}
                </Text>
                <Text style={AdminStyles.reservationMeta}>
                    Método de pago: {reservation.payment_method || "No especificado"}
                </Text>
                <Text style={AdminStyles.reservationMeta}>
                    Referencia: {reservation.reference_code || "Sin referencia"}
                </Text>
                {reservation.receipt_path ? (
                    <Text style={AdminStyles.reservationMeta}>Comprobante: {reservation.receipt_path}</Text>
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
    );
}