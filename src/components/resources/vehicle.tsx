// Resumen: Componente unificado resources/vehicle.tsx que renderiza un vehículo en variante full o minimal usando InventoryStyles y VehicleData.
import { InventoryStyles } from "@/constants/global-styles";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import api from "@/services/axios";
import { ElementVariant } from "@/types/base-resource";
import { VehicleData } from "@/types/vehicle";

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

export default function VehicleElement({ id, variant = "full" }: Props) {
  const [vehicle, setVehicle] = useState<VehicleData | null>(null);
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
      pathname: "/detail-screen/vehicle",
      params: { id },
    });
  };

  useEffect(() => {
    const fetchVehicleData = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(`/vehicles/${id}`);
        if (response.data?.success) {
          setVehicle(response.data.data);
        }
      } catch (error) {
        console.error("Error loading vehicle data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchVehicleData();
  }, [id]);

  if (isLoading) {
    return (
      <View style={stateStyles.feedbackContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!vehicle) {
    return (
      <View style={stateStyles.feedbackContainer}>
        <Text>Vehicle not found</Text>
      </View>
    );
  }

  const coverUri = vehicle.images?.[0] || vehicle.image_url || undefined;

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
          {vehicle.brand} {vehicle.model}
        </Text>

        <View style={infoViewStyle}>
          <Text>
            {vehicle.year} - {vehicle.type}
          </Text>
          <Text>Price: ${vehicle.price}</Text>
          <Text style={descriptionTextStyle} numberOfLines={2}>
            {vehicle.description}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}