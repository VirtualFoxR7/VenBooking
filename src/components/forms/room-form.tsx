// Resumen: Formulario completo de nueva habitación que sube las imágenes mediante Axios (api.post) con transformRequest para evitar el error Unsupported FormDataPart implementation de fetch en React Native.
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Picker } from "@react-native-picker/picker";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { Controller, useForm } from "react-hook-form";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import * as z from "zod";
import { stylesl } from "@/constants/global-styles";
import api from "@/services/axios";

interface InnOption {
    id: number;
    name: string;
    user_id?: number | string;
}

interface RoomFormProps {
    defaultInnId?: number;
}

export interface PickedRoomMediaAsset {
    uri: string;
    fileName: string;
    mimeType: string;
}

const roomFormSchema = z.object({
    inn_id: z.number().int().positive("Selecciona una posada"),
    room_number: z.string().trim().min(1, "Ingresa el número de habitación"),
    type: z.string().trim().min(2, "Ingresa el tipo de habitación"),
    description: z.string().trim().min(5, "Ingresa una descripción"),
    price: z.number().positive("El precio debe ser mayor que 0"),
    capacity: z.number().int().positive("La capacidad debe ser al menos 1"),
});

type RoomFormValues = z.infer<typeof roomFormSchema>;

function mapPickerAssets(
    assets: ImagePicker.ImagePickerAsset[],
    prefix: string
): PickedRoomMediaAsset[] {
    return assets.map((asset, index) => {
        const mimeType = asset.mimeType || "image/jpeg";
        const ext = mimeType.split("/")[1] || "jpg";
        const fileName =
            asset.fileName || `${prefix}-${Date.now()}-${index + 1}.${ext}`;
        return {
            uri: asset.uri,
            fileName,
            mimeType,
        };
    });
}

async function uploadSingleRoomImage(
    roomId: number,
    asset: PickedRoomMediaAsset,
    sortOrder: number,
    token: string | null
): Promise<void> {
    const formData = new FormData();
    formData.append("resourceType", "room");
    formData.append("resourceId", String(roomId));
    formData.append("sortOrder", String(sortOrder));
    formData.append("file", {
        uri: asset.uri,
        name: asset.fileName,
        type: asset.mimeType,
    } as unknown as Blob);

    const baseUrl = String(api.defaults.baseURL || "").replace(/\/$/, "");
    const endpoint = baseUrl.endsWith("/api")
        ? `${baseUrl}/media/resources`
        : `${baseUrl}/api/media/resources`;

    const headers: Record<string, string> = {
        "Content-Type": "multipart/form-data",
    };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await api.post(endpoint, formData, {
        headers,
        transformRequest: (data) => data,
    });

    if (!response.data?.success) {
        throw new Error(response.data?.message || `Error al subir imagen #${sortOrder}`);
    }
}

export default function RoomForm({ defaultInnId }: RoomFormProps) {
    const [inns, setInns] = useState<InnOption[]>([]);
    const [loadingInns, setLoadingInns] = useState(true);
    const [hasSession, setHasSession] = useState(false);
    const [priceText, setPriceText] = useState("");
    const [coverImage, setCoverImage] = useState<PickedRoomMediaAsset | null>(null);
    const [galleryImages, setGalleryImages] = useState<PickedRoomMediaAsset[]>([]);
    const [uploadProgress, setUploadProgress] = useState<string | null>(null);

    const {
        control,
        handleSubmit,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<RoomFormValues>({
        resolver: zodResolver(roomFormSchema),
        defaultValues: {
            inn_id: defaultInnId ?? 0,
            room_number: "",
            type: "",
            description: "",
            price: 0,
            capacity: 0,
        },
    });

    useEffect(() => {
        async function loadOwnerInns() {
            try {
                const [rawSession, storedToken] = await Promise.all([
                    SecureStore.getItemAsync("userSession"),
                    SecureStore.getItemAsync("userToken"),
                ]);

                let currentUserId: number | null = null;
                if (rawSession) {
                    const session = JSON.parse(rawSession);
                    const currentUser = session?.user || session;
                    const resolvedId =
                        currentUser?.id ?? currentUser?.user_id ?? currentUser?.userId;
                    if (resolvedId) {
                        currentUserId = Number(resolvedId);
                    }
                }

                setHasSession(Boolean(currentUserId && storedToken));

                const response = await api.get("/inns");
                const list: InnOption[] = Array.isArray(response.data?.data)
                    ? response.data.data
                    : Array.isArray(response.data)
                        ? response.data
                        : [];

                const ownerInns = currentUserId
                    ? list.filter((inn) => Number(inn.user_id) === currentUserId)
                    : [];

                setInns(ownerInns);

                if (
                    defaultInnId &&
                    ownerInns.some((inn) => Number(inn.id) === Number(defaultInnId))
                ) {
                    setValue("inn_id", Number(defaultInnId));
                } else {
                    setValue("inn_id", 0);
                }
            } catch (error) {
                console.error("Error al cargar posadas del posadero:", error);
                Alert.alert("Error", "No se pudieron cargar las posadas");
            } finally {
                setLoadingInns(false);
            }
        }

        loadOwnerInns();
    }, [defaultInnId, setValue]);

    const handlePickCoverImage = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            Alert.alert(
                "Permiso requerido",
                "Permite el acceso a la galería para elegir la imagen principal"
            );
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsMultipleSelection: false,
            quality: 0.85,
        });

        if (!result.canceled && result.assets?.length) {
            setCoverImage(mapPickerAssets([result.assets[0]], "room-cover")[0]);
        }
    };

    const handlePickGalleryImages = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            Alert.alert(
                "Permiso requerido",
                "Permite el acceso a la galería para agregar fotos a la galería"
            );
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsMultipleSelection: true,
            quality: 0.85,
        });

        if (!result.canceled && result.assets?.length) {
            const mapped = mapPickerAssets(result.assets, "room-gallery");
            setGalleryImages((prev) => [...prev, ...mapped]);
        }
    };

    const handleRemoveGalleryImage = (indexToRemove: number) => {
        setGalleryImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    };

    const onSubmit = async (values: RoomFormValues): Promise<void> => {
        const currentToken = await SecureStore.getItemAsync("userToken");
        if (!hasSession && !currentToken) {
            Alert.alert(
                "Sesión no encontrada",
                "Inicia sesión nuevamente para registrar una habitación"
            );
            return;
        }

        try {
            setUploadProgress("Guardando datos de la habitación...");

            const payload = {
                inn_id: values.inn_id,
                room_number: values.room_number,
                type: values.type,
                quality: "Media",
                description: values.description,
                price: values.price,
                capacity: values.capacity,
                status: 1,
                block: 0,
            };

            const response = await api.post("/rooms", payload);

            if (!response.data?.success) {
                setUploadProgress(null);
                Alert.alert(
                    "Aviso",
                    response.data?.message || "No se pudo guardar la habitación"
                );
                return;
            }

            const createdRoom = response.data?.data || response.data;
            const roomId = Number(createdRoom?.id ?? createdRoom?.room_id);

            const orderedAssets: PickedRoomMediaAsset[] = [
                ...(coverImage ? [coverImage] : []),
                ...galleryImages,
            ];

            if (roomId && orderedAssets.length > 0) {
                for (let i = 0; i < orderedAssets.length; i += 1) {
                    setUploadProgress(
                        `Subiendo imagen ${i + 1} de ${orderedAssets.length}...`
                    );
                    await uploadSingleRoomImage(roomId, orderedAssets[i], i + 1, currentToken);
                }
            }

            setUploadProgress(null);
            Alert.alert(
                "Éxito",
                "La habitación y sus imágenes se registraron correctamente"
            );
            router.back();
        } catch (error: unknown) {
            setUploadProgress(null);
            console.error("Error al registrar habitación:", error);
            const axiosErr = error as {
                response?: { data?: { message?: string; error?: string } };
                message?: string;
            };
            const message =
                axiosErr?.response?.data?.message ||
                axiosErr?.response?.data?.error ||
                axiosErr?.message ||
                "Ocurrió un error al enviar el formulario";
            Alert.alert("Error", message);
        }
    };

    if (loadingInns) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <ScrollView
            style={{ flex: 1, width: "100%" }}
            contentContainerStyle={{
                flexGrow: 1,
                width: "100%",
                justifyContent: "flex-start",
                alignItems: "stretch",
                paddingBottom: 140,
            }}
            nestedScrollEnabled={true}
            automaticallyAdjustKeyboardInsets={true}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={true}
        >
            <Text style={stylesl.title}>Nueva Habitación</Text>

            <Controller
                control={control}
                name="inn_id"
                render={({ field: { onChange, value } }) => (
                    <View
                        style={[
                            stylesl.input,
                            { height: "auto", paddingVertical: 0, justifyContent: "center" },
                            errors.inn_id && stylesl.inputError,
                        ]}
                    >
                        <Picker
                            selectedValue={value}
                            enabled={inns.length > 0}
                            onValueChange={(itemValue) => onChange(Number(itemValue))}
                        >
                            <Picker.Item
                                label={
                                    inns.length > 0
                                        ? "Selecciona una posada..."
                                        : "No tienes posadas registradas"
                                }
                                value={0}
                            />
                            {inns.map((inn) => (
                                <Picker.Item key={inn.id} label={inn.name} value={inn.id} />
                            ))}
                        </Picker>
                    </View>
                )}
            />
            {errors.inn_id && <Text style={stylesl.errorText}>{errors.inn_id.message}</Text>}

            <Controller
                control={control}
                name="room_number"
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={[stylesl.input, errors.room_number && stylesl.inputError]}
                        placeholder="Número de habitación"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                    />
                )}
            />
            {errors.room_number && (
                <Text style={stylesl.errorText}>{errors.room_number.message}</Text>
            )}

            <Controller
                control={control}
                name="type"
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={[stylesl.input, errors.type && stylesl.inputError]}
                        placeholder="Tipo (ej. Matrimonial, Doble, Suite)"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                    />
                )}
            />
            {errors.type && <Text style={stylesl.errorText}>{errors.type.message}</Text>}

            <Controller
                control={control}
                name="description"
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={[
                            stylesl.input,
                            { minHeight: 88, textAlignVertical: "top" },
                            errors.description && stylesl.inputError,
                        ]}
                        placeholder="Descripción"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        multiline
                    />
                )}
            />
            {errors.description && (
                <Text style={stylesl.errorText}>{errors.description.message}</Text>
            )}

            <TouchableOpacity style={stylesl.button} onPress={handlePickCoverImage}>
                <Text style={stylesl.buttonText}>
                    {coverImage
                        ? "Cambiar imagen principal"
                        : "Seleccionar imagen principal"}
                </Text>
            </TouchableOpacity>

            {coverImage && (
                <View style={{ marginBottom: 8 }}>
                    <Image
                        source={{ uri: coverImage.uri }}
                        style={{ width: "100%", height: 160, borderRadius: 8 }}
                        contentFit="cover"
                    />
                    <TouchableOpacity
                        style={stylesl.button}
                        onPress={() => setCoverImage(null)}
                    >
                        <Text style={stylesl.buttonText}>Quitar imagen principal</Text>
                    </TouchableOpacity>
                </View>
            )}

            <TouchableOpacity style={stylesl.button} onPress={handlePickGalleryImages}>
                <Text style={stylesl.buttonText}>
                    Agregar fotos a la galería ({galleryImages.length})
                </Text>
            </TouchableOpacity>

            {galleryImages.map((img, index) => (
                <View key={`${img.uri}-${index}`} style={{ width: "100%", marginBottom: 8 }}>
                    <Image
                        source={{ uri: img.uri }}
                        style={{ width: "100%", height: 140, borderRadius: 8, marginBottom: 6 }}
                        contentFit="cover"
                    />
                    <TouchableOpacity
                        style={stylesl.button}
                        onPress={() => handleRemoveGalleryImage(index)}
                    >
                        <Text style={stylesl.buttonText}>Quitar foto #{index + 1}</Text>
                    </TouchableOpacity>
                </View>
            ))}

            <Controller
                control={control}
                name="price"
                render={({ field: { onChange, onBlur } }) => (
                    <TextInput
                        style={[stylesl.input, errors.price && stylesl.inputError]}
                        placeholder="Precio por noche"
                        value={priceText}
                        onBlur={() => {
                            const parsed = parseFloat(priceText);
                            if (Number.isNaN(parsed)) {
                                setPriceText("");
                                onChange(0);
                            } else {
                                setPriceText(String(parsed));
                                onChange(parsed);
                            }
                            onBlur();
                        }}
                        onChangeText={(text) => {
                            const cleaned = text.replace(/[^0-9.]/g, "");
                            const parts = cleaned.split(".");
                            const normalized =
                                parts.length > 2
                                    ? `${parts[0]}.${parts.slice(1).join("")}`
                                    : cleaned;
                            setPriceText(normalized);
                            const parsed = parseFloat(normalized);
                            onChange(Number.isNaN(parsed) ? 0 : parsed);
                        }}
                        keyboardType="decimal-pad"
                    />
                )}
            />
            {errors.price && <Text style={stylesl.errorText}>{errors.price.message}</Text>}

            <Controller
                control={control}
                name="capacity"
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={[stylesl.input, errors.capacity && stylesl.inputError]}
                        placeholder="Capacidad de personas"
                        value={value > 0 ? String(value) : ""}
                        onBlur={onBlur}
                        onChangeText={(text) => {
                            const cleaned = text.replace(/[^0-9]/g, "");
                            const parsed = parseInt(cleaned, 10);
                            onChange(Number.isNaN(parsed) ? 0 : parsed);
                        }}
                        keyboardType="number-pad"
                    />
                )}
            />
            {errors.capacity && (
                <Text style={stylesl.errorText}>{errors.capacity.message}</Text>
            )}

            <TouchableOpacity
                style={[stylesl.button, { marginTop: 12 }, isSubmitting && { opacity: 0.7 }]}
                onPress={handleSubmit(onSubmit)}
                disabled={isSubmitting}
            >
                <Text style={stylesl.buttonText}>
                    {isSubmitting ? uploadProgress || "Guardando..." : "Guardar Habitación"}
                </Text>
            </TouchableOpacity>
        </ScrollView>
    );
}