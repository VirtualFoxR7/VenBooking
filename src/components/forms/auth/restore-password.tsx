import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { styless } from "@/constants/global-styles";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Alert,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as z from "zod";

const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000").replace(/\/+$/, "");

const restorePasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "El correo electrónico es obligatorio")
    .email("Ingresa un correo electrónico válido"),
});

type RestorePasswordFormValues = z.infer<typeof restorePasswordSchema>;

interface RestorePasswordProps {
  onSuccess?: () => void;
  onBack?: () => void;
}

export default function RestorePassword({
  onSuccess,
  onBack,
}: RestorePasswordProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RestorePasswordFormValues>({
    resolver: zodResolver(restorePasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/auth-screen");
    }
  };

  const onSubmit = async (data: RestorePasswordFormValues) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/recover-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: data.email.trim().toLowerCase(),
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result?.success === false) {
        Alert.alert(
          "Error",
          result?.message || result?.error || `No se pudo procesar la solicitud (HTTP ${response.status}).`
        );
        return;
      }

      Alert.alert(
        "Solicitud enviada",
        result?.message || "Se ha enviado una clave temporal de 16 caracteres a tu correo electrónico.",
        [
          {
            text: "Aceptar",
            onPress: () => {
              reset();
              if (onSuccess) {
                onSuccess();
              } else {
                router.replace("/auth-screen");
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error("Error al solicitar recuperación de contraseña:", error);
      Alert.alert("Error", "No se pudo conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styless.container}>
      <Text style={styless.title}>Recuperar Contraseña</Text>

      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={[styless.input, errors.email && styless.inputError]}
            placeholder="Correo electrónico"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
          />
        )}
      />
      {errors.email && (
        <Text style={styless.errorText}>{errors.email.message}</Text>
      )}

      <TouchableOpacity
        style={[styless.button, loading && styless.buttonDisabled]}
        onPress={handleSubmit(onSubmit)}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styless.buttonText}>Enviar Clave Temporal</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styless.cancelButton} onPress={handleBack} disabled={loading}>
        <Text style={styless.cancelButtonText}>Volver a iniciar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}