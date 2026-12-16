// Resumen: Separa la lógica de carga y navegación de VehicleElement respecto de VehicleElementView, elimina stateStyles local usando InventoryStyles y ajusta el título y la descripción para evitar desbordes y truncar a dos líneas con puntos suspensivos.
import { InventoryStyles } from "@/constants/global-styles";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import api from "@/services/axios";
import { ElementVariant } from "@/types/base-resource";
import { VehicleData } from "@/types/vehicle";

interface Props {
  id: string;
  variant?: ElementVariant;
}

interface VehicleElementViewProps {
  vehicle: VehicleData | null;
  isLoading: boolean;
  variant: ElementVariant;
  onPressDetails: () => void;
}

function VehicleElementView({
  vehicle,
  isLoading,
  variant,
  onPressDetails,
}: VehicleElementViewProps) {
  if (isLoading) {
    return (
      <View style={InventoryStyles.feedbackContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!vehicle) {
    return (
      <View style={InventoryStyles.feedbackContainer}>
        <Text>Vehicle not found</Text>
      </View>
    );
  }

  const isMinimal = variant === "minimal";
  const coverUri = vehicle.images?.[0] || vehicle.image_url || undefined;
  const vehicleTitle = `${vehicle.brand} ${vehicle.model}`;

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
          {vehicleTitle}
        </Text>

        <View
          style={
            isMinimal
              ? InventoryStyles.minimalInfoView
              : InventoryStyles.fullInfoView
          }
        >
          <Text numberOfLines={1} ellipsizeMode="tail">
            {vehicle.year} - {vehicle.type}
          </Text>
          <Text numberOfLines={1} ellipsizeMode="tail">
            Price: ${vehicle.price}
          </Text>
          <Text
            style={
              isMinimal
                ? InventoryStyles.minimalDescriptionText
                : InventoryStyles.fullDescriptionText
            }
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {vehicle.description}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function VehicleElement({ id, variant = "full" }: Props) {
  const [vehicle, setVehicle] = useState<VehicleData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchVehicleData = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(`/vehicles/${id}`);
        if (active && response.data?.success) {
          setVehicle(response.data.data);
        }
      } catch (error) {
        if (active) {
          console.error("Error loading vehicle data:", error);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    fetchVehicleData();

    return () => {
      active = false;
    };
  }, [id]);

  const handlePressDetails = () => {
    router.push({
      pathname: "/detail-screen/vehicle",
      params: { id },
    });
  };

  return (
    <VehicleElementView
      vehicle={vehicle}
      isLoading={isLoading}
      variant={variant}
      onPressDetails={handlePressDetails}
    />
  );
}