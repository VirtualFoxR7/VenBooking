// Resumen: Actualiza RoomElement para priorizar room.images[0] con respaldo en room.image_url manteniendo estilos globales, datos de la habitación y navegación al detalle.
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import api from "@/services/axios";
import { Images, InnStyles, PressableStyles } from "@/constants/global-styles";
import { RoomData } from "@/types/room";

interface RoomWithGallery extends RoomData {
    images?: string[];
}

interface Props {
    id: string;
}

export default function RoomElement({ id }: Props) {
    const [room, setRoom] = useState<RoomWithGallery | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const handlePressDetails = () => {
        router.push({
            pathname: "/detail-screen/room",
            params: { id: id },
        });
    };

    useEffect(() => {
        const fetchRoomData = async () => {
            try {
                const response = await api.get(`/rooms/${id}`);
                if (response.data.success) {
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
            <View>
                <Text>Loading...</Text>
            </View>
        );
    }

    if (!room) {
        return (
            <View>
                <Text>Room not found</Text>
            </View>
        );
    }

    const coverUrl = room.images?.[0] || room.image_url || undefined;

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
                    Room {room.room_number} - {room.type}
                </Text>
                <View>
                    <Text>Quality: {room.quality}</Text>
                    <Text>Price: ${room.price}</Text>
                </View>
            </View>
        </Pressable>
    );
}