// Resumen: Separa la lógica de obtención de datos y navegación de InnElement respecto de la vista visual InnElementView usando exclusivamente InventoryStyles.
import { InventoryStyles } from "@/constants/global-styles";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import api from "@/services/axios";
import { ElementVariant } from "@/types/base-resource";
import { InnData } from "@/types/inn";

interface Props {
  id: string;
  variant?: ElementVariant;
}

interface InnElementViewProps {
  inn: InnData | null;
  isLoading: boolean;
  variant: ElementVariant;
  onPressDetails: () => void;
}

function InnElementView({
  inn,
  isLoading,
  variant,
  onPressDetails,
}: InnElementViewProps) {
  if (isLoading) {
    return (
      <View style={InventoryStyles.feedbackContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!inn) {
    return (
      <View style={InventoryStyles.feedbackContainer}>
        <Text>Inn not found</Text>
      </View>
    );
  }

  const isMinimal = variant === "minimal";
  const coverUri = inn.images?.[0] || inn.image_url || undefined;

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
          {inn.name}
        </Text>

        <View
          style={
            isMinimal
              ? InventoryStyles.minimalInfoView
              : InventoryStyles.fullInfoView
          }
        >
          <Text numberOfLines={1} ellipsizeMode="tail">
            {inn.state}
          </Text>
          <Text numberOfLines={1} ellipsizeMode="tail">
            {inn.municipality}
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
            {inn.description}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function InnElement({ id, variant = "full" }: Props) {
  const [inn, setInn] = useState<InnData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchInnData = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(`/inns/${id}`);
        if (active && response.data?.success) {
          setInn(response.data.data);
        }
      } catch (error) {
        if (active) {
          console.error("Error loading inn data:", error);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    fetchInnData();

    return () => {
      active = false;
    };
  }, [id]);

  const handlePressDetails = () => {
    router.push({
      pathname: "/detail-screen/inn",
      params: { id },
    });
  };

  return (
    <InnElementView
      inn={inn}
      isLoading={isLoading}
      variant={variant}
      onPressDetails={handlePressDetails}
    />
  );
}