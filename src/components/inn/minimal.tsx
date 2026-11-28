// Resumen: Actualiza la fuente de imagen de InnElement para priorizar inn.images[0] con respaldo en inn.image_url conservando los estilos globales y la navegación al detalle.
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import api from "@/services/axios";
import { Images, InnStyles, PressableStyles } from "@/constants/global-styles";
import { InnData } from "@/types/inn";

interface InnWithGallery extends InnData {
  images?: string[];
}

interface Props {
  id: string;
}

export default function InnElement({ id }: Props) {
  const [inn, setInn] = useState<InnWithGallery | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const handlePressDetails = () => {
    router.push({
      pathname: "/detail-screen/inn",
      params: { id: id },
    });
  };

  useEffect(() => {
    const fetchInnData = async () => {
      try {
        const response = await api.get(`/inns/${id}`);
        if (response.data.success) {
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
      <View>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!inn) {
    return (
      <View>
        <Text>Inn not found</Text>
      </View>
    );
  }

  const coverUrl = inn.images?.[0] || inn.image_url || undefined;

  return (
    <Pressable
      onPress={handlePressDetails}
      style={({ pressed }) => [
        PressableStyles.notPressed,
        pressed && PressableStyles.pressed,
      ]}
    >
      <Pressable onPress={handlePressDetails}>
        <Image
          style={Images.InnMinimal}
          source={coverUrl ? { uri: coverUrl } : undefined}
          contentFit="cover"
          transition={1000}
        />
      </Pressable>

      <View style={InnStyles.MinimalContainer}>
        <Text
          style={InnStyles.MinimalTitle}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {inn.name}
        </Text>
        <View>
          <Text>{inn.state}</Text>
          <Text>{inn.municipality}</Text>
        </View>
      </View>
    </Pressable>
  );
}