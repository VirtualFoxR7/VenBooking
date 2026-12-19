// Resumen: Agrega un visor modal interactivo para ampliar, hacer zoom y desplazar tanto la portada como las imágenes de la galería en InnDetails, conservando la carga desde inn_images y los estilos del tema.
import { AdminStyles, DetailsStyles, FormStyles } from "@/constants/global-styles";
import { Colors } from "@/constants/colors";
import { SPACING } from "@/constants/theme";
import { router, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Image } from "expo-image";
import * as SecureStore from "expo-secure-store";
import { useFavorites } from "@/context/favorites-context";
import { useEffect, useMemo, useState } from "react";
import api from "@/services/axios";
import { InnData } from "@/types/inn";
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

export default function InnDetails() {
  const { id } = useLocalSearchParams();
  const innId = Array.isArray(id) ? id[0] : id;

  const [inn, setInn] = useState<InnData | null>(null);
  const [mediaGallery, setMediaGallery] = useState<string[]>([]);
  const [imageLoadError, setImageLoadError] = useState(false);
  const [viewerUri, setViewerUri] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [isInnkeeper, setIsInnkeeper] = useState(false);
  const [isUpdatingBlock, setIsUpdatingBlock] = useState(false);

  const { isFavorite, toggleFavorite } = useFavorites();
  const liked = innId ? isFavorite(innId) : false;

  useEffect(() => {
    const loadSession = async () => {
      try {
        const rawSession = await SecureStore.getItemAsync("userSession");
        if (!rawSession) return;

        const session = JSON.parse(rawSession);
        const currentUser = session?.user || session;
        const resolvedId = currentUser?.id ?? currentUser?.user_id ?? currentUser?.userId;
        const role = String(currentUser?.role ?? currentUser?.type ?? session?.role ?? "").toLowerCase();

        if (resolvedId) {
          setCurrentUserId(Number(resolvedId));
        }

        const hasInnkeeperRole =
          role === "innkeeper" ||
          role === "posadero" ||
          role === "owner" ||
          currentUser?.is_innkeeper === true;

        setIsInnkeeper(hasInnkeeperRole);
      } catch (error) {
        console.error("Error reading userSession:", error);
      }
    };

    loadSession();
  }, []);

  useEffect(() => {
    let active = true;

    const fetchInnDetails = async () => {
      if (!innId) return;
      setImageLoadError(false);
      try {
        const [innResponse, pathMediaRes, queryMediaRes] = await Promise.all([
          api.get(`/inns/${innId}`),
          api.get(`/media/resources/inn/${innId}`).catch(() => null),
          api
            .get("/media/resources", {
              params: {
                resourceType: "inn",
                resourceId: innId,
              },
            })
            .catch(() => null),
        ]);

        if (!active) return;

        const loadedInn: InnData | null = innResponse.data?.success
          ? innResponse.data.data
          : innResponse.data?.data ?? null;
        setInn(loadedInn);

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

        const fallbackInnUri = resolveMediaUri(
          (loadedInn as any)?.image_url || (loadedInn as any)?.imageUrl
        );

        const combined = Array.from(
          new Set([...resolvedUris, ...(fallbackInnUri ? [fallbackInnUri] : [])])
        );
        setMediaGallery(combined);
      } catch (error) {
        console.error("Error loading inn details:", error);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    fetchInnDetails();

    return () => {
      active = false;
    };
  }, [innId]);

  const coverUri = useMemo(() => {
    if (mediaGallery.length > 0) return mediaGallery[0];
    return resolveMediaUri((inn as any)?.image_url || (inn as any)?.imageUrl);
  }, [mediaGallery, inn]);

  const rawImagePath = String(
    (inn as any)?.image_url || (inn as any)?.imageUrl || ""
  ).trim();

  const isBlocked = Number((inn as any)?.block) === 1;

  const canManageBlock =
    Boolean(inn) &&
    isInnkeeper &&
    currentUserId !== null &&
    Number((inn as any)?.user_id) === Number(currentUserId);

  const openViewer = (uri: string) => {
    setZoomScale(1);
    setViewerUri(uri);
  };

  const closeViewer = () => {
    setViewerUri(null);
    setZoomScale(1);
  };

  const handleToggleBlockInn = async () => {
    if (!innId || !currentUserId || isUpdatingBlock) return;

    const actionTitle = isBlocked ? "Desbloquear posada" : "Bloquear posada";
    const actionMessage = isBlocked
      ? "Se reactivará esta posada junto con sus habitaciones y vehículos asociados. ¿Deseas continuar?"
      : "Se bloqueará esta posada junto con sus habitaciones y vehículos asociados. ¿Deseas continuar?";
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
              ? await api.patch(`/inns/${innId}/unblock`, { user_id: currentUserId })
              : await api.delete(`/inns/${innId}`, { data: { user_id: currentUserId } });

            if (response.data?.success) {
              setInn((prev) =>
                prev ? ({ ...prev, block: isBlocked ? 0 : 1 } as InnData) : prev
              );
              Alert.alert(
                "Listo",
                isBlocked
                  ? "La posada fue desbloqueada correctamente."
                  : "La posada fue bloqueada correctamente."
              );
            } else {
              Alert.alert(
                "Aviso",
                response.data?.message ||
                  (isBlocked
                    ? "No se pudo desbloquear la posada."
                    : "No se pudo bloquear la posada.")
              );
            }
          } catch (error: any) {
            console.error("Error updating inn block status:", error);
            const message =
              error?.response?.data?.message ||
              error?.response?.data?.error ||
              (isBlocked
                ? "Ocurrió un error al desbloquear la posada."
                : "Ocurrió un error al bloquear la posada.");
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

  if (!inn) {
    return (
      <View style={DetailsStyles.General}>
        <TouchableOpacity style={DetailsStyles.backButton} onPress={router.back}>
          <Text style={DetailsStyles.backButtonText}>Atrás</Text>
        </TouchableOpacity>
        <Text style={DetailsStyles.detailMeta}>ID Not Found</Text>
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
          <Text style={DetailsStyles.Title}>{inn.name}</Text>
          <Pressable onPress={() => innId && toggleFavorite(innId)}>
            <Text style={DetailsStyles.favoriteIcon}>{liked ? "❤️" : "🤍"}</Text>
          </Pressable>
        </View>

        {coverUri && !imageLoadError ? (
          <TouchableOpacity activeOpacity={0.88} onPress={() => openViewer(coverUri)}>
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
                onPress={() => openViewer(uri)}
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

        <Text style={DetailsStyles.detailMeta}>{inn.description}</Text>
        <Text style={DetailsStyles.detailMeta}>ID: {inn.id}</Text>
        <Text style={DetailsStyles.detailMeta}>State: {inn.state}</Text>
        <Text style={DetailsStyles.detailMeta}>Municipality: {inn.municipality}</Text>
        <Text style={DetailsStyles.detailMeta}>Parish: {inn.parish}</Text>
        <Text style={DetailsStyles.detailMeta}>Category: {inn.category}</Text>
        <Text style={DetailsStyles.detailMeta}>Email: {inn.email}</Text>
        <Text style={DetailsStyles.detailMeta}>Phone: {inn.phone}</Text>
        <Text style={DetailsStyles.detailMeta}>Status: {inn.status}</Text>

        <ReserveButton
          assetType="inn"
          asset={inn}
          label={isBlocked ? "Posada no disponible" : "Reservar posada"}
          disabled={isBlocked}
        />

        {canManageBlock && (
          <TouchableOpacity
            style={[
              isBlocked ? AdminStyles.approveButton : AdminStyles.rejectButton,
              DetailsStyles.blockActionSpacing,
              isUpdatingBlock && FormStyles.buttonDisabled,
            ]}
            onPress={handleToggleBlockInn}
            disabled={isUpdatingBlock}
          >
            <Text style={FormStyles.buttonText}>
              {isUpdatingBlock
                ? isBlocked
                  ? "Desbloqueando..."
                  : "Bloqueando..."
                : isBlocked
                  ? "Desbloquear posada"
                  : "Bloquear posada"}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      <Modal
        visible={Boolean(viewerUri)}
        transparent
        animationType="fade"
        onRequestClose={closeViewer}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: Colors.background,
            justifyContent: "space-between",
            padding: SPACING.md,
          }}
        >
          <View style={AdminStyles.reservationCard}>
            <Text style={AdminStyles.reservationTitle}>
              {inn.name} — Zoom {zoomScale.toFixed(1)}x
            </Text>
            <View style={AdminStyles.reservationActionsRow}>
              <TouchableOpacity
                style={FormStyles.roleOption}
                onPress={() => setZoomScale((prev) => Math.max(1, Number((prev - 0.5).toFixed(1))))}
              >
                <Text style={FormStyles.roleOptionText}>- Zoom</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={FormStyles.roleOption}
                onPress={() => setZoomScale(1)}
              >
                <Text style={FormStyles.roleOptionText}>1x</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={FormStyles.roleOption}
                onPress={() => setZoomScale((prev) => Math.min(3.5, Number((prev + 0.5).toFixed(1))))}
              >
                <Text style={FormStyles.roleOptionText}>+ Zoom</Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              alignItems: "center",
            }}
            maximumZoomScale={3.5}
            minimumZoomScale={1}
            bouncesZoom
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
          >
            <ScrollView
              horizontal
              contentContainerStyle={{
                flexGrow: 1,
                justifyContent: "center",
                alignItems: "center",
              }}
              showsHorizontalScrollIndicator={false}
            >
              {viewerUri ? (
                <Image
                  source={{ uri: viewerUri }}
                  style={{
                    width: 340 * zoomScale,
                    height: 340 * zoomScale,
                  }}
                  contentFit="contain"
                />
              ) : null}
            </ScrollView>
          </ScrollView>

          <TouchableOpacity style={FormStyles.button} onPress={closeViewer}>
            <Text style={FormStyles.buttonText}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
}