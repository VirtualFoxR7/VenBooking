// Resumen: Actualiza RoomForm para gestionar múltiples URLs de galería con useFieldArray y enviar images junto con image_url a POST /rooms manteniendo la validación numérica de precio y capacidad.
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Picker } from "@react-native-picker/picker";
import { router } from "expo-router";
import { Controller, useFieldArray, useForm } from "react-hook-form";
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
}

interface RoomFormProps {
    defaultInnId?: number;
}

const galleryItemSchema = z.object({
    url: z
        .string()
        .trim()
        .url("Ingresa una URL válida")
        .or(z.literal("")),
});

const roomFormSchema = z.object({
    inn_id: z.number().int().positive("Selecciona una posada"),
    room_number: z.string().trim().min(1, "Ingresa el número de habitación"),
    type: z.string().trim().min(2, "Ingresa el tipo de habitación"),
    description: z.string().trim().min(5, "Ingresa una descripción"),
    image_url: z
        .string()
        .trim()
        .url("Ingresa una URL válida")
        .or(z.literal("")),
    galleryImages: z.array(galleryItemSchema),
    price: z.number().positive("El precio debe ser mayor que 0"),
    capacity: z.number().int().positive("La capacidad debe ser al menos 1"),
});

type RoomFormValues = z.infer<typeof roomFormSchema>;

export default function RoomForm({ defaultInnId }: RoomFormProps) {
    const [inns, setInns] = useState<InnOption[]>([]);
    const [loadingInns, setLoadingInns] = useState(true);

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
            image_url: "",
            galleryImages: [],
            price: 0,
            capacity: 0,
        },
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "galleryImages",
    });

    useEffect(() => {
        async function loadInns() {
            try {
                const response = await api.get("/inns");
                const list: InnOption[] = Array.isArray(response.data?.data)
                    ? response.data.data
                    : Array.isArray(response.data)
                        ? response.data
                        : [];
                setInns(list);

                if (defaultInnId) {
                    setValue("inn_id", Number(defaultInnId));
                }
            } catch (error) {
                console.error("Error al cargar posadas:", error);
                Alert.alert("Error", "No se pudieron cargar las posadas");
            } finally {
                setLoadingInns(false);
            }
        }

        loadInns();
    }, [defaultInnId, setValue]);

    const onSubmit = async (values: RoomFormValues) => {
        try {
            const extraUrls = values.galleryImages
                .map((item) => item.url.trim())
                .filter(Boolean);

            const combinedImages = Array.from(
                new Set(
                    [values.image_url.trim(), ...extraUrls].filter(Boolean)
                )
            );

            const payload = {
                inn_id: values.inn_id,
                room_number: values.room_number,
                type: values.type,
                quality: "Media",
                image_url: combinedImages[0] || null,
                images: combinedImages,
                description: values.description,
                price: values.price,
                capacity: values.capacity,
                status: 1,
                block: 0,
            };

            const response = await api.post("/rooms", payload);

            if (response.data?.success) {
                Alert.alert("Éxito", "La habitación se registró correctamente");
                router.back();
            } else {
                Alert.alert("Aviso", response.data?.message || "No se pudo guardar la habitación");
            }
        } catch (error: any) {
            console.error("Error al registrar habitación:", error);
            const message =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                "Ocurrió un error al enviar el formulario";
            Alert.alert("Error", message);
        }
    };

    if (loadingInns) {
        return (
            <View style={stylesl.container}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <ScrollView contentContainerStyle={stylesl.container}>
            <Text style={stylesl.title}>Nueva Habitación</Text>

            <Controller
                control={control}
                name="inn_id"
                render={({ field: { onChange, value } }) => (
                    <View style={[stylesl.input, errors.inn_id && stylesl.inputError]}>
                        <Picker
                            selectedValue={value}
                            onValueChange={(itemValue) => onChange(Number(itemValue))}
                        >
                            <Picker.Item label="Selecciona una posada..." value={0} />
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
            {errors.room_number && <Text style={stylesl.errorText}>{errors.room_number.message}</Text>}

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
                        style={[stylesl.input, errors.description && stylesl.inputError]}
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
                        placeholder="URL de imagen principal"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        autoCapitalize="none"
                        keyboardType="url"
                    />
                )}
            />
            {errors.image_url && <Text style={stylesl.errorText}>{errors.image_url.message}</Text>}

            {fields.map((field, index) => (
                <View key={field.id}>
                    <Controller
                        control={control}
                        name={`galleryImages.${index}.url`}
                        render={({ field: { onChange, onBlur, value } }) => (
                            <TextInput
                                style={[
                                    stylesl.input,
                                    errors.galleryImages?.[index]?.url && stylesl.inputError,
                                ]}
                                placeholder={`URL de galería ${index + 2}`}
                                value={value}
                                onBlur={onBlur}
                                onChangeText={onChange}
                                autoCapitalize="none"
                                keyboardType="url"
                            />
                        )}
                    />
                    {errors.galleryImages?.[index]?.url && (
                        <Text style={stylesl.errorText}>
                            {errors.galleryImages[index]?.url?.message}
                        </Text>
                    )}
                    <TouchableOpacity
                        style={stylesl.button}
                        onPress={() => remove(index)}
                    >
                        <Text style={stylesl.buttonText}>Quitar foto</Text>
                    </TouchableOpacity>
                </View>
            ))}

            <TouchableOpacity
                style={stylesl.button}
                onPress={() => append({ url: "" })}
            >
                <Text style={stylesl.buttonText}>Agregar foto a la galería</Text>
            </TouchableOpacity>

            <Controller
                control={control}
                name="price"
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={[stylesl.input, errors.price && stylesl.inputError]}
                        placeholder="Precio por noche"
                        value={value > 0 ? String(value) : ""}
                        onBlur={onBlur}
                        onChangeText={(text) => {
                            const cleaned = text.replace(/[^0-9.]/g, "");
                            const parsed = parseFloat(cleaned);
                            onChange(Number.isNaN(parsed) ? 0 : parsed);
                        }}
                        keyboardType="numeric"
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
            {errors.capacity && <Text style={stylesl.errorText}>{errors.capacity.message}</Text>}

            <TouchableOpacity
                style={[stylesl.button, isSubmitting && { opacity: 0.7 }]}
                onPress={handleSubmit(onSubmit)}
                disabled={isSubmitting}
            >
                <Text style={stylesl.buttonText}>
                    {isSubmitting ? "Guardando..." : "Guardar Habitación"}
                </Text>
            </TouchableOpacity>
        </ScrollView>
    );
}