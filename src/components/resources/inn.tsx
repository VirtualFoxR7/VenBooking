// Resumen: Actualiza resources/inn.tsx para utilizar InventoryStyles desde global-styles.ts según la variante full o minimal sin duplicar reglas locales.
import { InventoryStyles } from "@/constants/global-styles";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import api from "@/services/axios";
import { ElementVariant } from "@/types/base-resource";
import { InnData } from "@/types/inn";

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

export default function InnElement({ id, variant = "full" }: Props) {
  const [inn, setInn] = useState<InnData | null>(null);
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
      pathname: "/detail-screen/inn",
      params: { id },
    });
  };

  useEffect(() => {
    const fetchInnData = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(`/inns/${id}`);
        if (response.data?.success) {
          setInn(response.data.data);
        }
      } catch (error) {
        console.error("Error loading inn data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInnData();
  }, [id]);

  if (isLoading) {
    return (
      <View style={stateStyles.feedbackContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!inn) {
    return (
      <View style={stateStyles.feedbackContainer}>
        <Text>Inn not found</Text>
      </View>
    );
  }

  const coverUri = inn.images?.[0] || inn.image_url || undefined;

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
          {inn.name}
        </Text>

        <View style={infoViewStyle}>
          <Text>{inn.state}</Text>
          <Text>{inn.municipality}</Text>
          <Text style={descriptionTextStyle} numberOfLines={2}>
            {inn.description}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}