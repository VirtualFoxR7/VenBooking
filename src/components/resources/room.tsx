// Resumen: Separa la lógica de carga y navegación de RoomElement respecto de RoomElementView, elimina stateStyles local usando InventoryStyles y ajusta el título y la descripción para evitar desbordes y truncar a dos líneas con puntos suspensivos.
import { InventoryStyles } from "@/constants/global-styles";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import api from "@/services/axios";
import { ElementVariant } from "@/types/base-resource";
import { RoomData } from "@/types/room";

interface Props {
  id: string;
  variant?: ElementVariant;
}

interface RoomElementViewProps {
  room: RoomData | null;
  isLoading: boolean;
  variant: ElementVariant;
  onPressDetails: () => void;
}

function RoomElementView({
  room,
  isLoading,
  variant,
  onPressDetails,
}: RoomElementViewProps) {
  if (isLoading) {
    return (
      <View style={InventoryStyles.feedbackContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!room) {
    return (
      <View style={InventoryStyles.feedbackContainer}>
        <Text>Room not found</Text>
      </View>
    );
  }

  const isMinimal = variant === "minimal";
  const coverUri = room.images?.[0] || room.image_url || undefined;
  const titleLabel = isMinimal
    ? `Room ${room.room_number} - ${room.type}`
    : `Room ${room.room_number}`;

  return (
    <Pressable
      onPress={onPressDetails}
      style={({ pressed }) => [
        isMinimal
          ? InventoryStyles.minimalContainer
          : InventoryStyles.fullContainer,
        pressed &&
          (isMinimal
            ? InventoryStyles.minimalContainerPressed
            : InventoryStyles.fullContainerPressed),
      ]}
    >
      <Image
        style={isMinimal ? InventoryStyles.minimalImage : InventoryStyles.fullImage}
        source={coverUri ? { uri: coverUri } : undefined}
        contentFit="cover"
        transition={1000}
      />

      <View
        style={
          isMinimal
            ? InventoryStyles.minimalMainTextView
            : InventoryStyles.fullMainTextView
        }
      >
        <Text
          style={
            isMinimal
              ? InventoryStyles.minimalTitleText
              : InventoryStyles.fullTitleText
          }
          numberOfLines={isMinimal ? 1 : 2}
          adjustsFontSizeToFit
          minimumFontScale={0.65}
          ellipsizeMode="tail"
        >
          {titleLabel}
        </Text>

        <View
          style={
            isMinimal
              ? InventoryStyles.minimalInfoView
              : InventoryStyles.fullInfoView
          }
        >
          {isMinimal ? (
            <>
              <Text numberOfLines={1} ellipsizeMode="tail">
                Quality: {room.quality}
              </Text>
              <Text numberOfLines={1} ellipsizeMode="tail">
                Price: ${room.price}
              </Text>
            </>
          ) : (
            <>
              <Text numberOfLines={1} ellipsizeMode="tail">
                {room.type}
              </Text>
              <Text numberOfLines={1} ellipsizeMode="tail">
                Price: ${room.price}
              </Text>
            </>
          )}
          <Text
            style={
              isMinimal
                ? InventoryStyles.minimalDescriptionText
                : InventoryStyles.fullDescriptionText
            }
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {room.description}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function RoomElement({ id, variant = "full" }: Props) {
  const [room, setRoom] = useState<RoomData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchRoomData = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(`/rooms/${id}`);
        if (active && response.data?.success) {
          setRoom(response.data.data);
        }
      } catch (error) {
        if (active) {
          console.error("Error loading room data:", error);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    fetchRoomData();

    return () => {
      active = false;
    };
  }, [id]);

  const handlePressDetails = () => {
    router.push({
      pathname: "/detail-screen/room",
      params: { id },
    });
  };

  return (
    <RoomElementView
      room={room}
      isLoading={isLoading}
      variant={variant}
      onPressDetails={handlePressDetails}
    />
  );
}