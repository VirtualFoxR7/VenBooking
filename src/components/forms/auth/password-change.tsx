// Resumen: Formulario de cambio de contraseña con validación Zod y actualización local de userData en SecureStore.
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { styless } from "@/constants/global-styles";
import * as SecureStore from "expo-secure-store";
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

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Debes ingresar tu contraseña actual"),
    newPassword: z
      .string()
      .min(6, "La nueva contraseña debe tener al menos 6 caracteres"),
    confirmPassword: z.string().min(6, "Debes confirmar la contraseña"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

interface PasswordChangeProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function PasswordChange({
  onSuccess,
  onCancel,
}: PasswordChangeProps) {
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const storedData = await SecureStore.getItemAsync("userData");

      if (storedData) {
        const user = JSON.parse(storedData);

        if (data.currentPassword !== user.password) {
          Alert.alert("Error", "La contraseña actual no es correcta.");
          setLoading(false);
          return;
        }

        user.password = data.newPassword;
        await SecureStore.setItemAsync("userData", JSON.stringify(user));

        Alert.alert("Éxito", "Contraseña actualizada correctamente.", [
          {
            text: "OK",
            onPress: () => {
              reset();
              onSuccess();
            },
          },
        ]);
      } else {
        Alert.alert("Error", "No se encontraron datos del usuario.");
      }
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Ocurrió un problema al cambiar la contraseña.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styless.container}>
      <Text style={styless.title}>Cambiar Contraseña</Text>

      <Controller
        control={control}
        name="currentPassword"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={[
              styless.input,
              errors.currentPassword && styless.inputError,
            ]}
            placeholder="Contraseña actual"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            secureTextEntry
          />
        )}
      />
      {errors.currentPassword && (
        <Text style={styless.errorText}>{errors.currentPassword.message}</Text>
      )}

      <Controller
        control={control}
        name="newPassword"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={[styless.input, errors.newPassword && styless.inputError]}
            placeholder="Nueva contraseña"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            secureTextEntry
          />
        )}
      />
      {errors.newPassword && (
        <Text style={styless.errorText}>{errors.newPassword.message}</Text>
      )}

      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[
                styless.input,
                errors.confirmPassword && styless.inputError,
              ]}
              placeholder="Confirmar nueva contraseña"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              secureTextEntry
            />
        )}
      />
      {errors.confirmPassword && (
        <Text style={styless.errorText}>{errors.confirmPassword.message}</Text>
      )}

      <TouchableOpacity
        style={[styless.button, loading && styless.buttonDisabled]}
        onPress={handleSubmit(onSubmit)}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styless.buttonText}>Actualizar Contraseña</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styless.cancelButton} onPress={onCancel}>
        <Text style={styless.cancelButtonText}>Cancelar</Text>
      </TouchableOpacity>
    </View>
  );
}