// Resumen: Componente unificado resources/room.tsx que renderiza una habitación en variante full o minimal usando InventoryStyles y RoomData.
import { InventoryStyles } from "@/constants/global-styles";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import api from "@/services/axios";
import { ElementVariant } from "@/types/base-resource";
import { RoomData } from "@/types/room";

interface Props {
  id: string;
  variant?: ElementVariant;
}

const stateStyles = StyleSheet.create({
  feedbackContainer: {
    padding: 20,
    alignItems: "center",
  },
});

export default function RoomElement({ id, variant = "full" }: Props) {
  const [room, setRoom] = useState<RoomData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isMinimal = variant === "minimal";

  const containerStyle = isMinimal
    ? InventoryStyles.minimalContainer
    : InventoryStyles.fullContainer;
  const containerPressedStyle = isMinimal
    ? InventoryStyles.minimalContainerPressed
    : InventoryStyles.fullContainerPressed;
  const imageStyle = isMinimal
    ? InventoryStyles.minimalImage
    : InventoryStyles.fullImage;
  const mainTextViewStyle = isMinimal
    ? InventoryStyles.minimalMainTextView
    : InventoryStyles.fullMainTextView;
  const titleTextStyle = isMinimal
    ? InventoryStyles.minimalTitleText
    : InventoryStyles.fullTitleText;
  const infoViewStyle = isMinimal
    ? InventoryStyles.minimalInfoView
    : InventoryStyles.fullInfoView;
  const descriptionTextStyle = isMinimal
    ? InventoryStyles.minimalDescriptionText
    : InventoryStyles.fullDescriptionText;

  const handlePressDetails = () => {
    router.push({
      pathname: "/detail-screen/room",
      params: { id },
    });
  };

  useEffect(() => {
    const fetchRoomData = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(`/rooms/${id}`);
        if (response.data?.success) {
          setRoom(response.data.data);
        }
      } catch (error) {
        console.error("Error loading room data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRoomData();
  }, [id]);

  if (isLoading) {
    return (
      <View style={stateStyles.feedbackContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!room) {
    return (
      <View style={stateStyles.feedbackContainer}>
        <Text>Room not found</Text>
      </View>
    );
  }

  const coverUri = room.images?.[0] || room.image_url || undefined;
  const titleLabel = isMinimal
    ? `Room ${room.room_number} - ${room.type}`
    : `Room ${room.room_number}`;

  return (
    <Pressable
      onPress={handlePressDetails}
      style={({ pressed }) => [
        containerStyle,
        pressed && containerPressedStyle,
      ]}
    >
      <Image
        style={imageStyle}
        source={coverUri ? { uri: coverUri } : undefined}
        contentFit="cover"
        transition={1000}
      />

      <View style={mainTextViewStyle}>
        <Text
          style={titleTextStyle}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {titleLabel}
        </Text>

        <View style={infoViewStyle}>
          {isMinimal ? (
            <>
              <Text>Quality: {room.quality}</Text>
              <Text>Price: ${room.price}</Text>
            </>
          ) : (
            <>
              <Text>{room.type}</Text>
              <Text>Price: ${room.price}</Text>
            </>
          )}
          <Text style={descriptionTextStyle} numberOfLines={2}>
            {room.description}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}