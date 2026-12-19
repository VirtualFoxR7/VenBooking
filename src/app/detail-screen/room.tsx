// Resumen: Integra carga de galería desde room_images, normalización de rutas VenMedia y visor interactivo ImageModal en RoomDetails.
import { AdminStyles, DetailsStyles, FormStyles } from "@/constants/global-styles";
import { Colors } from "@/constants/colors";
import { SPACING } from "@/constants/theme";
import api from "@/services/axios";
import { RoomData } from "@/types/room";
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

export default function RoomDetails() {
    const { id } = useLocalSearchParams();
    const roomId = Array.isArray(id) ? id[0] : id;

    const [room, setRoom] = useState<RoomData | null>(null);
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

        const fetchRoomDetails = async () => {
            if (!roomId) return;
            setImageLoadError(false);
            try {
                const [roomResponse, pathMediaRes, queryMediaRes] = await Promise.all([
                    api.get(`/rooms/${roomId}`),
                    api.get(`/media/resources/room/${roomId}`).catch(() => null),
                    api
                        .get("/media/resources", {
                            params: {
                                resourceType: "room",
                                resourceId: roomId,
                            },
                        })
                        .catch(() => null),
                ]);

                if (!active) return;

                const loadedRoom: RoomData | null = roomResponse.data?.success
                    ? roomResponse.data.data
                    : roomResponse.data?.data ?? null;
                setRoom(loadedRoom);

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

                const fallbackRoomUri = resolveMediaUri(
                    (loadedRoom as any)?.image_url || (loadedRoom as any)?.imageUrl
                );

                const combined = Array.from(
                    new Set([...resolvedUris, ...(fallbackRoomUri ? [fallbackRoomUri] : [])])
                );
                setMediaGallery(combined);
            } catch (error) {
                console.error("Error loading room details:", error);
            } finally {
                if (active) {
                    setIsLoading(false);
                }
            }
        };

        fetchRoomDetails();

        return () => {
            active = false;
        };
    }, [roomId]);

    const coverUri = useMemo(() => {
        if (mediaGallery.length > 0) return mediaGallery[0];
        return resolveMediaUri((room as any)?.image_url || (room as any)?.imageUrl);
    }, [mediaGallery, room]);

    const rawImagePath = String(
        (room as any)?.image_url || (room as any)?.imageUrl || ""
    ).trim();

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
        <>
            <ScrollView
                style={DetailsStyles.General}
                contentContainerStyle={{ paddingBottom: SPACING.xl * 3 }}
            >
                <TouchableOpacity style={DetailsStyles.backButton} onPress={router.back}>
                    <Text style={DetailsStyles.backButtonText}>Atrás</Text>
                </TouchableOpacity>

                <View style={DetailsStyles.detailHeaderRow}>
                    <Text style={DetailsStyles.Title}>Room {room.room_number}</Text>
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
            </ScrollView>

            <ImageModal
                visible={Boolean(viewerUri)}
                uri={viewerUri}
                title={`Habitación ${room.room_number}`}
                subtitle={rawImagePath || null}
                onClose={() => setViewerUri(null)}
            />
        </>
    );
}