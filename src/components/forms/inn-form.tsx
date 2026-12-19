// Resumen: Formulario completo de nueva posada que sube las imágenes usando Axios (api.post) para evitar el error Unsupported FormDataPart implementation en fetch de React Native.
import { useEffect, useRef, useState } from "react";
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

interface LocationItem {
    id: number;
    name: string;
    state_id?: number;
    municipality_id?: number;
    flag_url?: string | null;
    status?: number;
}

export interface PickedMediaAsset {
    uri: string;
    fileName: string;
    mimeType: string;
}

const innFormSchema = z.object({
    name: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres"),
    description: z.string().trim().min(10, "La descripción debe tener al menos 10 caracteres"),
    phone: z.string().trim().min(7, "Ingresa un teléfono válido"),
    email: z.string().trim().email("Ingresa un correo electrónico válido"),
    state_id: z.number().int().positive("Selecciona un estado"),
    municipality_id: z.number().int().positive("Selecciona un municipio"),
    parish_id: z.number().int().positive("Selecciona una parroquia"),
});

type InnFormValues = z.infer<typeof innFormSchema>;

function mapPickerAssets(
    assets: ImagePicker.ImagePickerAsset[],
    prefix: string
): PickedMediaAsset[] {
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

async function uploadSingleInnImage(
    innId: number,
    asset: PickedMediaAsset,
    sortOrder: number,
    token: string | null
): Promise<void> {
    const formData = new FormData();
    formData.append("resourceType", "inn");
    formData.append("resourceId", String(innId));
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

export default function InnForm() {
    const [userId, setUserId] = useState<number | null>(null);
    const [hasToken, setHasToken] = useState(false);
    const [states, setStates] = useState<LocationItem[]>([]);
    const [municipalities, setMunicipalities] = useState<LocationItem[]>([]);
    const [parishes, setParishes] = useState<LocationItem[]>([]);
    const [loadingStates, setLoadingStates] = useState(true);
    const [loadingMunicipalities, setLoadingMunicipalities] = useState(false);
    const [loadingParishes, setLoadingParishes] = useState(false);
    const [coverImage, setCoverImage] = useState<PickedMediaAsset | null>(null);
    const [galleryImages, setGalleryImages] = useState<PickedMediaAsset[]>([]);
    const [uploadProgress, setUploadProgress] = useState<string | null>(null);
    const emailTouchedRef = useRef(false);

    const {
        control,
        handleSubmit,
        setValue,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<InnFormValues>({
        resolver: zodResolver(innFormSchema),
        defaultValues: {
            name: "",
            description: "",
            phone: "",
            email: "",
            state_id: 0,
            municipality_id: 0,
            parish_id: 0,
        },
    });

    const selectedStateId = watch("state_id");
    const selectedMunicipalityId = watch("municipality_id");

    useEffect(() => {
        async function loadInitialData() {
            try {
                const [rawSession, storedToken] = await Promise.all([
                    SecureStore.getItemAsync("userSession"),
                    SecureStore.getItemAsync("userToken"),
                ]);

                setHasToken(Boolean(storedToken));

                if (rawSession) {
                    const session = JSON.parse(rawSession);
                    const currentUser = session?.user || session;
                    const resolvedId =
                        currentUser?.id ?? currentUser?.user_id ?? currentUser?.userId;
                    if (resolvedId) {
                        setUserId(Number(resolvedId));
                    }
                    if (currentUser?.email && !emailTouchedRef.current) {
                        setValue("email", String(currentUser.email));
                    }
                }

                const response = await api.get("/states");
                const list: LocationItem[] = Array.isArray(response.data?.data)
                    ? response.data.data
                    : Array.isArray(response.data)
                        ? response.data
                        : [];
                setStates(list);
            } catch (error) {
                console.error("Error al cargar estados o sesión:", error);
                Alert.alert("Error", "No se pudieron cargar los estados iniciales");
            } finally {
                setLoadingStates(false);
            }
        }

        loadInitialData();
    }, [setValue]);

    useEffect(() => {
        setValue("municipality_id", 0);
        setValue("parish_id", 0);
        setParishes([]);

        if (!selectedStateId) {
            setMunicipalities([]);
            return;
        }

        async function fetchMunicipalities() {
            setLoadingMunicipalities(true);
            try {
                const response = await api.get("/municipalities", {
                    params: { state_id: selectedStateId },
                });
                const rawList: LocationItem[] = Array.isArray(response.data?.data)
                    ? response.data.data
                    : Array.isArray(response.data)
                        ? response.data
                        : [];

                const filtered = rawList.filter((item) =>
                    item.state_id !== undefined
                        ? Number(item.state_id) === Number(selectedStateId)
                        : true
                );
                setMunicipalities(filtered);
            } catch (error) {
                console.error("Error al cargar municipios:", error);
                setMunicipalities([]);
            } finally {
                setLoadingMunicipalities(false);
            }
        }

        fetchMunicipalities();
    }, [selectedStateId, setValue]);

    useEffect(() => {
        setValue("parish_id", 0);

        if (!selectedMunicipalityId) {
            setParishes([]);
            return;
        }

        async function fetchParishes() {
            setLoadingParishes(true);
            try {
                const response = await api.get("/parishes", {
                    params: {
                        state_id: selectedStateId || undefined,
                        municipality_id: selectedMunicipalityId,
                    },
                });
                const rawList: LocationItem[] = Array.isArray(response.data?.data)
                    ? response.data.data
                    : Array.isArray(response.data)
                        ? response.data
                        : [];

                const filtered = rawList.filter((item) => {
                    const matchesMunicipality =
                        item.municipality_id !== undefined
                            ? Number(item.municipality_id) === Number(selectedMunicipalityId)
                            : true;
                    const matchesState =
                        item.state_id !== undefined && selectedStateId
                            ? Number(item.state_id) === Number(selectedStateId)
                            : true;
                    return matchesMunicipality && matchesState;
                });

                setParishes(filtered);
            } catch (error) {
                console.error("Error al cargar parroquias:", error);
                setParishes([]);
            } finally {
                setLoadingParishes(false);
            }
        }

        fetchParishes();
    }, [selectedMunicipalityId, selectedStateId, setValue]);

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
            setCoverImage(mapPickerAssets([result.assets[0]], "inn-cover")[0]);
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
            const mapped = mapPickerAssets(result.assets, "inn-gallery");
            setGalleryImages((prev) => [...prev, ...mapped]);
        }
    };

    const handleRemoveGalleryImage = (indexToRemove: number) => {
        setGalleryImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    };

    const onSubmit = async (values: InnFormValues): Promise<void> => {
        const currentToken = await SecureStore.getItemAsync("userToken");
        if (!userId || (!hasToken && !currentToken)) {
            Alert.alert(
                "Sesión no encontrada",
                "Vuelve a iniciar sesión para registrar una posada"
            );
            return;
        }

        try {
            setUploadProgress("Guardando datos de la posada...");

            const payload = {
                name: values.name,
                description: values.description,
                phone: values.phone,
                email: values.email,
                user_id: userId,
                block: 0,
                quality: "Media",
                state_id: values.state_id,
                municipality_id: values.municipality_id,
                parish_id: values.parish_id,
            };

            const response = await api.post("/inns", payload);

            if (!response.data?.success) {
                setUploadProgress(null);
                Alert.alert("Aviso", response.data?.message || "No se pudo guardar la posada");
                return;
            }

            const createdInn = response.data?.data || response.data;
            const innId = Number(createdInn?.id ?? createdInn?.inn_id);

            const orderedAssets: PickedMediaAsset[] = [
                ...(coverImage ? [coverImage] : []),
                ...galleryImages,
            ];

            if (innId && orderedAssets.length > 0) {
                for (let i = 0; i < orderedAssets.length; i += 1) {
                    setUploadProgress(
                        `Subiendo imagen ${i + 1} de ${orderedAssets.length}...`
                    );
                    await uploadSingleInnImage(innId, orderedAssets[i], i + 1, currentToken);
                }
            }

            setUploadProgress(null);
            Alert.alert("Éxito", "La posada y sus imágenes se registraron correctamente");
            router.back();
        } catch (error: unknown) {
            setUploadProgress(null);
            console.error("Error al registrar posada:", error);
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

    if (loadingStates) {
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
            <Text style={stylesl.title}>Nueva Posada</Text>

            <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={[stylesl.input, errors.name && stylesl.inputError]}
                        placeholder="Nombre"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                    />
                )}
            />
            {errors.name && <Text style={stylesl.errorText}>{errors.name.message}</Text>}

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
                name="phone"
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={[stylesl.input, errors.phone && stylesl.inputError]}
                        placeholder="Teléfono"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        keyboardType="phone-pad"
                    />
                )}
            />
            {errors.phone && <Text style={stylesl.errorText}>{errors.phone.message}</Text>}

            <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={[stylesl.input, errors.email && stylesl.inputError]}
                        placeholder="Correo electrónico"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={(text) => {
                            emailTouchedRef.current = true;
                            onChange(text);
                        }}
                        autoCapitalize="none"
                        keyboardType="email-address"
                    />
                )}
            />
            {errors.email && <Text style={stylesl.errorText}>{errors.email.message}</Text>}

            <Controller
                control={control}
                name="state_id"
                render={({ field: { onChange, value } }) => (
                    <View
                        style={[
                            stylesl.input,
                            { height: "auto", paddingVertical: 0, justifyContent: "center" },
                            errors.state_id && stylesl.inputError,
                        ]}
                    >
                        <Picker
                            selectedValue={value}
                            onValueChange={(itemValue) => onChange(Number(itemValue))}
                        >
                            <Picker.Item label="Selecciona un estado..." value={0} />
                            {states.map((state) => (
                                <Picker.Item key={state.id} label={state.name} value={state.id} />
                            ))}
                        </Picker>
                    </View>
                )}
            />
            {errors.state_id && (
                <Text style={stylesl.errorText}>{errors.state_id.message}</Text>
            )}

            <Controller
                control={control}
                name="municipality_id"
                render={({ field: { onChange, value } }) => (
                    <View
                        style={[
                            stylesl.input,
                            { height: "auto", paddingVertical: 0, justifyContent: "center" },
                            errors.municipality_id && stylesl.inputError,
                        ]}
                    >
                        <Picker
                            selectedValue={value}
                            enabled={Boolean(selectedStateId) && !loadingMunicipalities}
                            onValueChange={(itemValue) => onChange(Number(itemValue))}
                        >
                            <Picker.Item
                                label={
                                    !selectedStateId
                                        ? "Primero selecciona un estado..."
                                        : loadingMunicipalities
                                            ? "Cargando municipios..."
                                            : municipalities.length > 0
                                                ? "Selecciona un municipio..."
                                                : "Sin municipios para este estado"
                                }
                                value={0}
                            />
                            {municipalities.map((municipality) => (
                                <Picker.Item
                                    key={municipality.id}
                                    label={municipality.name}
                                    value={municipality.id}
                                />
                            ))}
                        </Picker>
                    </View>
                )}
            />
            {errors.municipality_id && (
                <Text style={stylesl.errorText}>{errors.municipality_id.message}</Text>
            )}

            <Controller
                control={control}
                name="parish_id"
                render={({ field: { onChange, value } }) => (
                    <View
                        style={[
                            stylesl.input,
                            { height: "auto", paddingVertical: 0, justifyContent: "center" },
                            errors.parish_id && stylesl.inputError,
                        ]}
                    >
                        <Picker
                            selectedValue={value}
                            enabled={
                                Boolean(selectedStateId) &&
                                Boolean(selectedMunicipalityId) &&
                                !loadingParishes
                            }
                            onValueChange={(itemValue) => onChange(Number(itemValue))}
                        >
                            <Picker.Item
                                label={
                                    !selectedMunicipalityId
                                        ? "Primero selecciona un municipio..."
                                        : loadingParishes
                                            ? "Cargando parroquias..."
                                            : parishes.length > 0
                                                ? "Selecciona una parroquia..."
                                                : "Sin parroquias para este municipio"
                                }
                                value={0}
                            />
                            {parishes.map((parish) => (
                                <Picker.Item
                                    key={parish.id}
                                    label={parish.name}
                                    value={parish.id}
                                />
                            ))}
                        </Picker>
                    </View>
                )}
            />
            {errors.parish_id && (
                <Text style={stylesl.errorText}>{errors.parish_id.message}</Text>
            )}

            <TouchableOpacity
                style={[stylesl.button, { marginTop: 12 }, isSubmitting && { opacity: 0.7 }]}
                onPress={handleSubmit(onSubmit)}
                disabled={isSubmitting}
            >
                <Text style={stylesl.buttonText}>
                    {isSubmitting ? uploadProgress || "Guardando..." : "Guardar Posada"}
                </Text>
            </TouchableOpacity>
        </ScrollView>
    );
}