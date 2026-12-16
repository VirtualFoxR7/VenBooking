import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormStyles } from "@/constants/global-styles";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as z from "zod";
import api from "@/services/axios";
import TestButton from "@/components/test-button";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const loginSchema = z.object({
  email: z.string().email("Correo electrónico no válido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

export interface LoginPayload {
  token: string;
  data?: unknown;
}

interface LoginProps {
  onSuccess: (payload: LoginPayload) => Promise<void> | void;
  onSwitchToRegister: () => void;
  onSwitchToRestorePassword: () => void;
}

export default function Login({
  onSuccess,
  onSwitchToRegister,
  onSwitchToRestorePassword,
}: LoginProps) {
  const [emailStatus, setEmailStatus] = useState<
    "idle" | "checking" | "registered" | "unregistered" | "invalid"
  >("idle");
  const [emailFeedback, setEmailFeedback] = useState("");

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const watchedEmail = watch("email");

  useEffect(() => {
    const trimmed = (watchedEmail || "").trim();

    if (!trimmed) {
      setEmailStatus("idle");
      setEmailFeedback("");
      return;
    }

    if (!EMAIL_REGEX.test(trimmed)) {
      setEmailStatus("invalid");
      setEmailFeedback("Formato de correo electrónico no válido");
      return;
    }

    setEmailStatus("checking");
    setEmailFeedback("");

    const timer = setTimeout(async () => {
      try {
        const response = await api.post("/users/check-email", { email: trimmed });
        if (response.data?.available === false) {
          setEmailStatus("registered");
          setEmailFeedback("");
        } else {
          setEmailStatus("unregistered");
          setEmailFeedback("Este correo no está registrado");
        }
      } catch (error: any) {
        console.error("Error checking email:", error);
        setEmailStatus("idle");
        setEmailFeedback("");
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [watchedEmail]);

  const onSubmit = async (data: any) => {
    if (emailStatus === "unregistered") {
      Alert.alert(
        "Correo no registrado",
        "No existe una cuenta asociada a ese correo electrónico."
      );
      return;
    }

    try {
      const response = await api.post("/users/signin", {
        email: data.email,
        password: data.password,
      });

      if (response.data.success && response.data.token) {
        await onSuccess({
          token: response.data.token,
          data: response.data.data,
        });
      } else {
        Alert.alert("Error", response.data.message || "Credenciales incorrectas");
      }
    } catch (error: any) {
      console.error("Error during login:", error);
      const errorMessage =
        error.response?.data?.message || "No se pudo conectar con el servidor";
      Alert.alert("Error de autenticación", errorMessage);
    }
  };

  return (
    <View style={FormStyles.container}>
      <Text style={FormStyles.title}>Iniciar Sesión</Text>

      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={[
              FormStyles.input,
              (errors.email || emailStatus === "unregistered") && FormStyles.inputError,
            ]}
            placeholder="Correo electrónico"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        )}
      />
      {errors.email && (
        <Text style={FormStyles.errorText}>{errors.email.message}</Text>
      )}
      {!errors.email && Boolean(emailFeedback) && (
        <Text style={FormStyles.errorText}>{emailFeedback}</Text>
      )}

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={[FormStyles.input, errors.password && FormStyles.inputError]}
            placeholder="Contraseña"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            secureTextEntry
          />
        )}
      />
      {errors.password && (
        <Text style={FormStyles.errorText}>{errors.password.message}</Text>
      )}

      <TouchableOpacity
        style={[FormStyles.button, isSubmitting && FormStyles.buttonDisabled]}
        onPress={handleSubmit(onSubmit)}
        disabled={isSubmitting}
      >
        <Text style={FormStyles.buttonText}>
          {isSubmitting ? "Entrando..." : "Entrar"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={FormStyles.recoveryButton}
        onPress={onSwitchToRestorePassword}
      >
        <Text style={FormStyles.recoveryButtonText}>¿Olvidaste tu contraseña?</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={FormStyles.recoveryButton}
        onPress={onSwitchToRegister}
      >
        <Text style={FormStyles.recoveryButtonText}>
          ¿No tienes una cuenta? Regístrate
        </Text>
      </TouchableOpacity>

      <TestButton />
    </View>
  );
}