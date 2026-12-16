// Resumen: Actualiza el botón "Atrás" en InnDetails para usar DetailsStyles.backButton y DetailsStyles.backButtonText con fondo rojo y texto blanco.
import { AdminStyles, DetailsStyles, FormStyles } from "@/constants/global-styles";
import { Colors } from "@/constants/colors";
import { router, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Image } from "expo-image";
import * as SecureStore from "expo-secure-store";
import { useFavorites } from "@/context/favorites-context";
import { useEffect, useState } from "react";
import api from "@/services/axios";
import { InnData } from "@/types/inn";
import { ReserveButton } from "@/components/reserve-button";

export default function InnDetails() {
  const { id } = useLocalSearchParams();
  const innId = Array.isArray(id) ? id[0] : id;

  const [inn, setInn] = useState<InnData | null>(null);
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
    const fetchInnDetails = async () => {
      if (!innId) return;
      try {
        const response = await api.get(`/inns/${innId}`);
        if (response.data.success) {
          setInn(response.data.data);
        }
      } catch (error) {
        console.error("Error loading inn details:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInnDetails();
  }, [innId]);

  const isBlocked = Number((inn as any)?.block) === 1;

  const canManageBlock =
    Boolean(inn) &&
    isInnkeeper &&
    currentUserId !== null &&
    Number((inn as any)?.user_id) === Number(currentUserId);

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
    <View style={DetailsStyles.General}>
      <TouchableOpacity style={DetailsStyles.backButton} onPress={router.back}>
        <Text style={DetailsStyles.backButtonText}>Atrás</Text>
      </TouchableOpacity>

      <View style={DetailsStyles.detailHeaderRow}>
        <Text style={DetailsStyles.Title}>{inn.name}</Text>
        <Pressable onPress={() => innId && toggleFavorite(innId)}>
          <Text style={DetailsStyles.favoriteIcon}>{liked ? "❤️" : "🤍"}</Text>
        </Pressable>
      </View>

      <Image source={{ uri: inn.image_url }} style={DetailsStyles.Image} />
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
    </View>
  );
}