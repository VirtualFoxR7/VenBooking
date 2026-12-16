import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Colors } from "@/constants/colors";
import { FormStyles } from "@/constants/global-styles";
import * as SecureStore from "expo-secure-store";
import { Controller, useForm, type Resolver } from "react-hook-form";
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

interface PasswordChangeTargetUser {
  id?: number | string;
  email?: string;
  first_name?: string;
  last_name?: string;
  profile_type?: string;
}

interface PasswordChangeProps {
  onSuccess: () => void;
  onCancel: () => void;
  isAdminMode?: boolean;
  targetUser?: PasswordChangeTargetUser | null;
}

interface PasswordChangeFormValues {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

function extractRole(parsed: any): string | null {
  if (!parsed || typeof parsed !== "object") return null;
  const candidate =
    parsed.profile_type ??
    parsed.profileType ??
    parsed.role ??
    parsed.user_type ??
    parsed.userType ??
    parsed.user?.profile_type ??
    parsed.user?.profileType ??
    parsed.user?.role ??
    parsed.user?.user_type ??
    parsed.user?.userType ??
    parsed.data?.profile_type ??
    parsed.data?.profileType ??
    parsed.data?.role ??
    parsed.data?.user?.profile_type ??
    parsed.data?.user?.profileType ??
    parsed.data?.user?.role ??
    null;

  return typeof candidate === "string" && candidate.trim() !== ""
    ? candidate.trim().toLowerCase()
    : null;
}

function buildPasswordChangeSchema(hideCurrentPassword: boolean) {
  return z
    .object({
      currentPassword: hideCurrentPassword
        ? z.string()
        : z.string().min(1, "Debes ingresar tu contraseña actual"),
      newPassword: z
        .string()
        .min(6, "La nueva contraseña debe tener al menos 6 caracteres"),
      confirmPassword: z.string().min(6, "Debes confirmar la contraseña"),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: "Las contraseñas no coinciden",
      path: ["confirmPassword"],
    });
}

export default function PasswordChange({
  onSuccess,
  onCancel,
  isAdminMode = false,
  targetUser = null,
}: PasswordChangeProps) {
  const [loading, setLoading] = useState(false);
  const [sessionRole, setSessionRole] = useState<string | null>(null);
  const [roleLoaded, setRoleLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    const loadSessionRole = async () => {
      try {
        const storedData =
          (await SecureStore.getItemAsync("userData")) ||
          (await SecureStore.getItemAsync("user"));
        if (!active) return;

        if (!storedData) {
          setSessionRole(null);
          setRoleLoaded(true);
          return;
        }

        const parsed = JSON.parse(storedData);
        setSessionRole(extractRole(parsed));
      } catch {
        if (active) setSessionRole(null);
      } finally {
        if (active) setRoleLoaded(true);
      }
    };

    loadSessionRole();
    return () => {
      active = false;
    };
  }, []);

  const targetUserId = targetUser?.id;
  const hasValidTargetUser =
    targetUserId !== undefined &&
    targetUserId !== null &&
    String(targetUserId).trim() !== "";

  const isConfirmedAdmin = sessionRole === "administrador";
  const isNonAdminUser = roleLoaded && sessionRole !== null && sessionRole !== "administrador";
  const isAdminChangingTargetUser =
    Boolean(isAdminMode) && hasValidTargetUser && (isConfirmedAdmin || !isNonAdminUser);

  const schema = buildPasswordChangeSchema(isAdminChangingTargetUser);
  const resolver = zodResolver(schema) as Resolver<PasswordChangeFormValues>;

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<PasswordChangeFormValues>({
    resolver,
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    reset({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  }, [isAdminChangingTargetUser, targetUserId, reset]);

  const onSubmit = async (data: PasswordChangeFormValues) => {
    setLoading(true);
    try {
      const token =
        (await SecureStore.getItemAsync("userToken")) ||
        (await SecureStore.getItemAsync("authToken")) ||
        (await SecureStore.getItemAsync("token"));

      if (!token) {
        Alert.alert("Sesión expirada", "Inicia sesión nuevamente para cambiar tu contraseña.");
        return;
      }

      const endpoint = isAdminChangingTargetUser
        ? `${API_BASE_URL}/api/admin/users/change-password`
        : `${API_BASE_URL}/api/users/change-password`;

      const payload = isAdminChangingTargetUser
        ? {
            targetUserId,
            newPassword: data.newPassword,
          }
        : {
            currentPassword: data.currentPassword,
            newPassword: data.newPassword,
          };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result?.success === false) {
        Alert.alert(
          "Error",
          result?.message || result?.error || `No se pudo actualizar la contraseña (HTTP ${response.status}).`
        );
        return;
      }

      if (!isAdminChangingTargetUser) {
        const storedData = await SecureStore.getItemAsync("userData");
        if (storedData) {
          const parsedUser = JSON.parse(storedData);
          if ("password" in parsedUser) {
            delete parsedUser.password;
            await SecureStore.setItemAsync("userData", JSON.stringify(parsedUser));
          }
        }
      }

      Alert.alert(
        "Éxito",
        result?.message ||
          (isAdminChangingTargetUser
            ? "Contraseña del usuario actualizada correctamente."
            : "Contraseña actualizada correctamente."),
        [
          {
            text: "OK",
            onPress: () => {
              reset();
              onSuccess();
            },
          },
        ]
      );
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Ocurrió un problema al conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  const targetLabel = targetUser?.email || (hasValidTargetUser ? `ID #${targetUserId}` : "");
  const showCurrentPasswordField = !isAdminChangingTargetUser;

  return (
    <View style={FormStyles.container}>
      <Text style={FormStyles.title}>
        {isAdminChangingTargetUser ? "Cambiar Contraseña de Usuario" : "Cambiar Contraseña"}
      </Text>

      {isAdminChangingTargetUser && targetLabel ? (
        <Text style={FormStyles.infoText}>Usuario objetivo: {targetLabel}</Text>
      ) : null}

      {showCurrentPasswordField ? (
        <>
          <Controller
            control={control}
            name="currentPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={[
                  FormStyles.input,
                  errors.currentPassword && FormStyles.inputError,
                ]}
                placeholder="Contraseña actual"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                secureTextEntry
              />
            )}
          />
          {errors.currentPassword ? (
            <Text style={FormStyles.errorText}>{errors.currentPassword.message}</Text>
          ) : null}
        </>
      ) : null}

      <Controller
        control={control}
        name="newPassword"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={[FormStyles.input, errors.newPassword && FormStyles.inputError]}
            placeholder="Nueva contraseña"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            secureTextEntry
          />
        )}
      />
      {errors.newPassword ? (
        <Text style={FormStyles.errorText}>{errors.newPassword.message}</Text>
      ) : null}

      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={[
              FormStyles.input,
              errors.confirmPassword && FormStyles.inputError,
            ]}
            placeholder="Confirmar nueva contraseña"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            secureTextEntry
          />
        )}
      />
      {errors.confirmPassword ? (
        <Text style={FormStyles.errorText}>{errors.confirmPassword.message}</Text>
      ) : null}

      <TouchableOpacity
        style={[FormStyles.button, loading && FormStyles.buttonDisabled]}
        onPress={handleSubmit(onSubmit)}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={Colors.onPrimary} />
        ) : (
          <Text style={FormStyles.buttonText}>Actualizar Contraseña</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={FormStyles.cancelButton} onPress={onCancel}>
        <Text style={FormStyles.cancelButtonText}>Cancelar</Text>
      </TouchableOpacity>
    </View>
  );
}