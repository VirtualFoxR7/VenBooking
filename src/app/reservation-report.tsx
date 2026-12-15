// Resumen: Muestra el reporte detallado de una reservación junto con los datos del bien asociado, preparado para exportar a PDF en una etapa posterior.
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ReservedAssetSummary } from "@/components/reserved-asset-summary";
import { stylesl } from "@/constants/global-styles";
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
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    if (!reservation) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 16 }}>
                <Text>No se encontró la información de la reservación.</Text>
                <TouchableOpacity style={[stylesl.button, { marginTop: 12 }]} onPress={() => router.back()}>
                    <Text style={stylesl.buttonText}>Volver</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <ScrollView
            style={{ flex: 1, width: "100%" }}
            contentContainerStyle={{ flexGrow: 1, width: "100%", paddingBottom: 140 }}
        >
            <Text style={stylesl.title}>Reporte de Reservación #{reservation.id}</Text>

            <View style={[stylesl.input, { height: "auto", paddingVertical: 12, marginBottom: 12 }]}>
                <Text style={{ fontWeight: "bold", marginBottom: 4 }}>Resumen de la Reserva</Text>
                <Text>Estado: {reservation.status}</Text>
                <Text>Tipo: {reservation.reservation_type}</Text>
                <Text>Usuario solicitante ID: {reservation.user_id}</Text>
                <Text>
                    Período: {reservation.start_date} a {reservation.end_date}
                </Text>
                <Text>Monto total: ${Number(reservation.total_amount || 0).toFixed(2)}</Text>
                <Text>Método de pago: {reservation.payment_method || "No especificado"}</Text>
                <Text>Referencia: {reservation.reference_code || "Sin referencia"}</Text>
                {reservation.receipt_path ? (
                    <Text>Comprobante: {reservation.receipt_path}</Text>
                ) : null}
            </View>

            <ReservedAssetSummary reservation={reservation} />

            <TouchableOpacity
                style={[stylesl.button, { marginTop: 8, opacity: 0.7 }]}
                disabled
            >
                <Text style={stylesl.buttonText}>Comprobante PDF (próximamente)</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}