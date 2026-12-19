// Resumen: Integra carga de galería desde vehicle_images, normalización de rutas VenMedia y visor interactivo ImageModal en VehicleDetails.
import { AdminStyles, DetailsStyles, FormStyles } from "@/constants/global-styles";
import { Colors } from "@/constants/colors";
import { SPACING } from "@/constants/theme";
import api from "@/services/axios";
import { VehicleData } from "@/types/vehicle";
import { Image } from "expo-image";
import { ImageModal } from "@/components/image-modal";
import { router, useLocalSearchParams } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { ReserveButton } from "@/components/reserve-button";

const SUPABASE_BUCKET =
    process.env.EXPO_PUBLIC_SUPABASE_BUCKET || "VenMedia";

type VehicleDetailRecord = VehicleData & {
    block?: number | string | boolean | null;
    user_id?: number | string;
};

const normalizeBlockFlag = (value: unknown): number => {
    if (typeof value === "boolean") return value ? 1 : 0;
    const parsed = Number(value);
    return parsed === 1 ? 1 : 0;
};

function resolveMediaUri(rawPath: string | null | undefined): string | null {
    if (!rawPath || typeof rawPath !== "string") return null;
    const trimmed = rawPath.trim();
    if (!trimmed) return null;

    if (/^https?:\/\//i.test(trimmed)) {
        return trimmed;
    }

    const cleanPath = trimmed
        .replace(/^\/+/, "")
        .replace(new RegExp(`^${SUPABASE_BUCKET}/`, "i"), "");

    const supaBase = String(process.env.EXPO_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
    if (supaBase) {
        return `${supaBase}/storage/v1/object/public/${SUPABASE_BUCKET}/${encodeURI(cleanPath)}`;
    }

    const baseUrl = String(api.defaults.baseURL || "").replace(/\/api\/?$/, "");
    if (baseUrl) {
        return `${baseUrl}/storage/v1/object/public/${SUPABASE_BUCKET}/${encodeURI(cleanPath)}`;
    }

    return null;
}

function extractResourceList(payload: any): any[] {
    if (Array.isArray(payload?.data?.images)) return payload.data.images;
    if (Array.isArray(payload?.data?.items)) return payload.data.items;
    if (Array.isArray(payload?.data?.resources)) return payload.data.resources;
    if (Array.isArray(payload?.images)) return payload.images;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload)) return payload;
    return [];
}

export default function VehicleDetails() {
    const { id } = useLocalSearchParams();
    const vehicleId = Array.isArray(id) ? id[0] : id;

    const [vehicle, setVehicle] = useState<VehicleDetailRecord | null>(null);
    const [mediaGallery, setMediaGallery] = useState<string[]>([]);
    const [imageLoadError, setImageLoadError] = useState(false);
    const [viewerUri, setViewerUri] = useState<string | null>(null);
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
        let active = true;

        const fetchVehicleDetails = async () => {
            if (!vehicleId) return;
            setImageLoadError(false);
            try {
                const [vehicleResponse, pathMediaRes, queryMediaRes] = await Promise.all([
                    api.get(`/vehicles/${vehicleId}`),
                    api.get(`/media/resources/vehicle/${vehicleId}`).catch(() => null),
                    api
                        .get("/media/resources", {
                            params: {
                                resourceType: "vehicle",
                                resourceId: vehicleId,
                            },
                        })
                        .catch(() => null),
                ]);

                if (!active) return;

                const loadedVehicle: VehicleDetailRecord | null = vehicleResponse.data?.success
                    ? vehicleResponse.data.data
                    : vehicleResponse.data?.data ?? null;
                setVehicle(loadedVehicle);

                const pathRows = pathMediaRes ? extractResourceList(pathMediaRes.data) : [];
                const queryRows = queryMediaRes ? extractResourceList(queryMediaRes.data) : [];
                const rawResources = pathRows.length > 0 ? pathRows : queryRows;

                const ordered = [...rawResources].sort(
                    (a, b) =>
                        Number(a?.sort_order ?? a?.sortOrder ?? 0) -
                        Number(b?.sort_order ?? b?.sortOrder ?? 0)
                );

                const resolvedUris = ordered
                    .map((item) =>
                        resolveMediaUri(
                            item?.public_url ||
                                item?.publicUrl ||
                                item?.signed_url ||
                                item?.signedUrl ||
                                item?.image_url ||
                                item?.imageUrl ||
                                item?.url
                        )
                    )
                    .filter((uri): uri is string => Boolean(uri));

                const fallbackVehicleUri = resolveMediaUri(
                    (loadedVehicle as any)?.image_url || (loadedVehicle as any)?.imageUrl
                );

                const combined = Array.from(
                    new Set([...resolvedUris, ...(fallbackVehicleUri ? [fallbackVehicleUri] : [])])
                );
                setMediaGallery(combined);
            } catch (error) {
                console.error("Error loading vehicle details:", error);
            } finally {
                if (active) {
                    setIsLoading(false);
                }
            }
        };

        fetchVehicleDetails();

        return () => {
            active = false;
        };
    }, [vehicleId]);

    const coverUri = useMemo(() => {
        if (mediaGallery.length > 0) return mediaGallery[0];
        return resolveMediaUri((vehicle as any)?.image_url || (vehicle as any)?.imageUrl);
    }, [mediaGallery, vehicle]);

    const rawImagePath = String(
        (vehicle as any)?.image_url || (vehicle as any)?.imageUrl || ""
    ).trim();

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
                <TouchableOpacity style={DetailsStyles.backButton} onPress={router.back}>
                    <Text style={FormStyles.cancelButtonText}>Atrás</Text>
                </TouchableOpacity>
                <Text style={DetailsStyles.detailMeta}>Vehicle ID Not Found</Text>
            </View>
        );
    }

    return (
        <>
            <ScrollView
                style={DetailsStyles.General}
                contentContainerStyle={{ paddingBottom: SPACING.xl * 3 }}
            >
                <TouchableOpacity style={DetailsStyles.backButton} onPress={router.back}>
                    <Text style={DetailsStyles.backButtonText}>Atrás</Text>
                </TouchableOpacity>

                <View style={DetailsStyles.detailHeaderRow}>
                    <Text style={DetailsStyles.Title}>{vehicle.brand} {vehicle.model}</Text>
                </View>

                {coverUri && !imageLoadError ? (
                    <TouchableOpacity activeOpacity={0.88} onPress={() => setViewerUri(coverUri)}>
                        <Image
                            source={{ uri: coverUri }}
                            style={DetailsStyles.Image}
                            contentFit="cover"
                            onError={() => setImageLoadError(true)}
                        />
                        <Text style={DetailsStyles.detailMeta}>Toca para ampliar</Text>
                    </TouchableOpacity>
                ) : (
                    <View style={[DetailsStyles.Image, { justifyContent: "center", alignItems: "center" }]}>
                        <Text style={DetailsStyles.detailMeta}>
                            {rawImagePath
                                ? `Imagen no disponible (${rawImagePath})`
                                : "Sin imagen registrada"}
                        </Text>
                    </View>
                )}

                {mediaGallery.length > 1 && (
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={{ marginVertical: SPACING.sm }}
                    >
                        {mediaGallery.slice(1).map((uri, idx) => (
                            <TouchableOpacity
                                key={`${uri}-${idx}`}
                                activeOpacity={0.88}
                                onPress={() => setViewerUri(uri)}
                            >
                                <Image
                                    source={{ uri }}
                                    style={{ width: 120, height: 90, borderRadius: 8, marginRight: SPACING.sm }}
                                    contentFit="cover"
                                />
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                )}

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
            </ScrollView>

            <ImageModal
                visible={Boolean(viewerUri)}
                uri={viewerUri}
                title={`${vehicle.brand} ${vehicle.model}`}
                subtitle={rawImagePath || null}
                onClose={() => setViewerUri(null)}
            />
        </>
    );
}