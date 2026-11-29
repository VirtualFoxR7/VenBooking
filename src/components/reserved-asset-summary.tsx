// Resumen: Consulta y muestra los datos del bien reservado (posada, habitación o vehículo) a partir de reservation_type y su id correspondiente.
import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { stylesl } from "@/constants/global-styles";
import api from "@/services/axios";
import { AssetSnapshot, AssetType, ReservationItem } from "@/types/reservation";

interface ReservedAssetSummaryProps {
    reservation: Pick<
        ReservationItem,
        "reservation_type" | "inn_id" | "room_id" | "vehicle_id"
    >;
}

function getTargetEndpoint(type: AssetType, id: number): string {
    if (type === "inn") return `/inns/${id}`;
    if (type === "room") return `/rooms/${id}`;
    return `/vehicles/${id}`;
}

export function ReservedAssetSummary({ reservation }: ReservedAssetSummaryProps) {
    const [asset, setAsset] = useState<AssetSnapshot | null>(null);
    const [loading, setLoading] = useState(true);

    const assetType: AssetType = reservation.reservation_type;
    const assetId =
        assetType === "inn"
            ? Number(reservation.inn_id || 0)
            : assetType === "room"
                ? Number(reservation.room_id || 0)
                : Number(reservation.vehicle_id || 0);

    useEffect(() => {
        let active = true;

        async function loadAssetDetails() {
            if (!assetId) {
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                const endpoint = getTargetEndpoint(assetType, assetId);
                const response = await api.get(endpoint);
                const data = response.data?.data ?? response.data ?? null;
                if (active) {
                    setAsset(data);
                }
            } catch (error) {
                console.error("Error cargando datos del bien para el reporte:", error);
                if (active) {
                    setAsset(null);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadAssetDetails();
        return () => {
            active = false;
        };
    }, [assetId, assetType]);

    if (loading) {
        return (
            <View style={[stylesl.input, { height: "auto", paddingVertical: 12 }]}>
                <ActivityIndicator size="small" />
            </View>
        );
    }

    const typeTitle =
        assetType === "inn"
            ? "Datos de la Posada"
            : assetType === "room"
                ? "Datos de la Habitación"
                : "Datos del Vehículo";

    const mainTitle =
        asset?.name ||
        asset?.title ||
        (asset?.room_number ? `Habitación ${asset.room_number}` : "") ||
        ([asset?.brand, asset?.model].filter(Boolean).join(" ")) ||
        `Bien #${assetId}`;

    return (
        <View style={[stylesl.input, { height: "auto", paddingVertical: 12, marginBottom: 12 }]}>
            <Text style={{ fontWeight: "bold", marginBottom: 4 }}>{typeTitle}</Text>
            <Text style={{ fontWeight: "600" }}>{mainTitle}</Text>
            <Text>ID del bien: {assetId || "No disponible"}</Text>

            {assetType === "room" && asset?.type ? (
                <Text>Tipo de habitación: {String(asset.type)}</Text>
            ) : null}

            {assetType === "vehicle" ? (
                <>
                    {asset?.type ? <Text>Tipo: {String(asset.type)}</Text> : null}
                    {asset?.registration_plate ? (
                        <Text>Placa / Matrícula: {String(asset.registration_plate)}</Text>
                    ) : null}
                </>
            ) : null}

            {asset?.price !== undefined && asset?.price !== null ? (
                <Text>Tarifa unitaria: ${Number(asset.price || 0).toFixed(2)}</Text>
            ) : null}

            {!asset && assetId > 0 ? (
                <Text>No se pudieron obtener detalles adicionales del bien.</Text>
            ) : null}
        </View>
    );
}