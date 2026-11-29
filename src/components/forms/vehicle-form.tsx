// Resumen: Verifica sesión y token en VehicleForm, mejora la edición decimal de price y normaliza la placa al enviar POST /vehicles.
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Picker } from "@react-native-picker/picker";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { Controller, useForm } from "react-hook-form";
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

interface VehicleFormProps {
    defaultInnId?: number;
}

const currentYear = new Date().getFullYear() + 1;

const vehicleFormSchema = z.object({
    inn_id: z.number().int().positive("Selecciona una posada"),
    type: z.string().trim().min(2, "Ingresa el tipo de vehículo"),
    brand: z.string().trim().min(2, "Ingresa la marca"),
    model: z.string().trim().min(1, "Ingresa el modelo"),
    year: z
        .number()
        .int()
        .min(1950, "Ingresa un año válido")
        .max(currentYear, "El año no es válido"),
    registration_plate: z.string().trim().min(3, "Ingresa la placa o matrícula"),
    description: z.string().trim().min(5, "Ingresa una descripción"),
    image_url: z
        .string()
        .trim()
        .url("Ingresa una URL válida")
        .or(z.literal("")),
    price: z.number().positive("El precio debe ser mayor que 0"),
    capacity: z.number().int().positive("La capacidad debe ser al menos 1"),
});

type VehicleFormValues = z.infer<typeof vehicleFormSchema>;

export default function VehicleForm({ defaultInnId }: VehicleFormProps) {
    const [inns, setInns] = useState<InnOption[]>([]);
    const [loadingInns, setLoadingInns] = useState(true);
    const [hasSession, setHasSession] = useState(false);
    const [priceText, setPriceText] = useState("");

    const {
        control,
        handleSubmit,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<VehicleFormValues>({
        resolver: zodResolver(vehicleFormSchema),
        defaultValues: {
            inn_id: defaultInnId ?? 0,
            type: "",
            brand: "",
            model: "",
            year: new Date().getFullYear(),
            registration_plate: "",
            description: "",
            image_url: "",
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

    const onSubmit = async (values: VehicleFormValues) => {
        const currentToken = await SecureStore.getItemAsync("userToken");
        if (!hasSession && !currentToken) {
            Alert.alert(
                "Sesión no encontrada",
                "Inicia sesión nuevamente para registrar un vehículo"
            );
            return;
        }

        try {
            const payload = {
                inn_id: values.inn_id,
                type: values.type,
                brand: values.brand,
                model: values.model,
                year: values.year,
                registration_plate: values.registration_plate.trim().toUpperCase(),
                description: values.description,
                image_url: values.image_url || null,
                price: values.price,
                capacity: values.capacity,
                status: "available",
                block: 0,
            };

            const response = await api.post("/vehicles", payload);

            if (response.data?.success) {
                Alert.alert("Éxito", "El vehículo se registró correctamente");
                router.back();
            } else {
                Alert.alert("Aviso", response.data?.message || "No se pudo guardar el vehículo");
            }
        } catch (error: any) {
            console.error("Error al registrar vehículo:", error);
            const message =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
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
            <Text style={stylesl.title}>Nuevo Vehículo</Text>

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
                name="type"
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={[stylesl.input, errors.type && stylesl.inputError]}
                        placeholder="Tipo (ej. Camioneta, Sedán, Moto, Lancha)"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                    />
                )}
            />
            {errors.type && <Text style={stylesl.errorText}>{errors.type.message}</Text>}

            <Controller
                control={control}
                name="brand"
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={[stylesl.input, errors.brand && stylesl.inputError]}
                        placeholder="Marca"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                    />
                )}
            />
            {errors.brand && <Text style={stylesl.errorText}>{errors.brand.message}</Text>}

            <Controller
                control={control}
                name="model"
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={[stylesl.input, errors.model && stylesl.inputError]}
                        placeholder="Modelo"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                    />
                )}
            />
            {errors.model && <Text style={stylesl.errorText}>{errors.model.message}</Text>}

            <Controller
                control={control}
                name="year"
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={[stylesl.input, errors.year && stylesl.inputError]}
                        placeholder="Año"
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
            {errors.year && <Text style={stylesl.errorText}>{errors.year.message}</Text>}

            <Controller
                control={control}
                name="registration_plate"
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={[stylesl.input, errors.registration_plate && stylesl.inputError]}
                        placeholder="Placa / Matrícula"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        autoCapitalize="characters"
                    />
                )}
            />
            {errors.registration_plate && (
                <Text style={stylesl.errorText}>{errors.registration_plate.message}</Text>
            )}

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
            {errors.description && <Text style={stylesl.errorText}>{errors.description.message}</Text>}

            <Controller
                control={control}
                name="image_url"
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={[stylesl.input, errors.image_url && stylesl.inputError]}
                        placeholder="URL de imagen"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        autoCapitalize="none"
                        keyboardType="url"
                    />
                )}
            />
            {errors.image_url && <Text style={stylesl.errorText}>{errors.image_url.message}</Text>}

            <Controller
                control={control}
                name="price"
                render={({ field: { onChange, onBlur } }) => (
                    <TextInput
                        style={[stylesl.input, errors.price && stylesl.inputError]}
                        placeholder="Precio por día"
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
                                parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : cleaned;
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
                        placeholder="Capacidad de pasajeros"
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
            {errors.capacity && <Text style={stylesl.errorText}>{errors.capacity.message}</Text>}

            <TouchableOpacity
                style={[stylesl.button, { marginTop: 12 }, isSubmitting && { opacity: 0.7 }]}
                onPress={handleSubmit(onSubmit)}
                disabled={isSubmitting}
            >
                <Text style={stylesl.buttonText}>
                    {isSubmitting ? "Guardando..." : "Guardar Vehículo"}
                </Text>
            </TouchableOpacity>
        </ScrollView>
    );
}