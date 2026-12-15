// Resumen: Define explícitamente ProfileType y RegisterFormValues y valida el rol permitido en refine para evitar comparaciones sin superposición con "administrador".
import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { stylesl } from "@/constants/global-styles";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as z from "zod";
import api from "@/services/axios";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ProfileType = "turista" | "posadero" | "administrador";

type RegisterFormValues = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  confirm_password: string;
  profile_type: ProfileType;
};

const buildSignUpSchema = (allowAdminRole: boolean) =>
  z
    .object({
      first_name: z.string().min(2, "El nombre es obligatorio"),
      last_name: z.string().min(2, "El apellido es obligatorio"),
      email: z.string().email("Correo electrónico no válido"),
      password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
      confirm_password: z.string().min(6, "Debes confirmar la contraseña"),
      profile_type: z.enum(["turista", "posadero", "administrador"], {
        message: "Selecciona un tipo de usuario válido",
      }),
    })
    .refine(
      (data) => allowAdminRole || data.profile_type !== "administrador",
      {
        message: "Selecciona un tipo de usuario válido",
        path: ["profile_type"],
      }
    )
    .refine((data) => data.password === data.confirm_password, {
      message: "Las contraseñas no coinciden",
      path: ["confirm_password"],
    });

interface RegisterProps {
  onSuccess: () => void;
  onSwitchToLogin?: () => void;
  isAdminMode?: boolean;
  skipEmailVerification?: boolean;
}

export default function Register({
  onSuccess,
  onSwitchToLogin,
  isAdminMode = false,
  skipEmailVerification = false,
}: RegisterProps) {
  const bypassEmailChecks = isAdminMode || skipEmailVerification;

  const [emailStatus, setEmailStatus] = useState<
    "idle" | "checking" | "available" | "taken" | "invalid"
  >("idle");
  const [emailFeedback, setEmailFeedback] = useState("");

  const schema = useMemo(() => buildSignUpSchema(isAdminMode), [isAdminMode]);

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      password: "",
      confirm_password: "",
      profile_type: "turista",
    },
  });

  const watchedEmail = watch("email");

  useEffect(() => {
    if (bypassEmailChecks) {
      setEmailStatus("idle");
      setEmailFeedback("");
      return;
    }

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
    setEmailFeedback("Verificando correo...");

    const timer = setTimeout(async () => {
      try {
        const response = await api.post("/users/check-email", { email: trimmed });
        if (response.data?.available === false) {
          setEmailStatus("taken");
          setEmailFeedback(response.data.message || "El correo ya está en uso");
        } else {
          setEmailStatus("available");
          setEmailFeedback(response.data.message || "Correo disponible");
        }
      } catch (error: any) {
        setEmailStatus("idle");
        setEmailFeedback(error?.response?.data?.message || "");
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [watchedEmail, bypassEmailChecks]);

  const onSubmit = async (data: RegisterFormValues) => {
    if (!bypassEmailChecks && emailStatus === "taken") {
      Alert.alert(
        "Correo no disponible",
        "El correo ya está en uso, prueba con otro."
      );
      return;
    }

    const endpoint = isAdminMode ? "/admin/users" : "/users/signup";

    try {
      const response = await api.post(endpoint, {
        first_name: data.first_name.trim(),
        last_name: data.last_name.trim(),
        email: data.email.trim(),
        password: data.password,
        confirm_password: data.confirm_password,
        profile_type: data.profile_type,
      });

      if (response.data.success) {
        reset();
        Alert.alert(
          "Éxito",
          isAdminMode
            ? "Usuario creado correctamente por administración"
            : "Usuario registrado correctamente",
          [{ text: "OK", onPress: onSuccess }]
        );
      } else {
        Alert.alert(
          "Error",
          response.data.message ||
            response.data.error ||
            "No se pudo completar el registro"
        );
      }
    } catch (error: any) {
      console.error("Error during sign up:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Error al conectar con el servidor";
      Alert.alert("Error", errorMessage);
    }
  };

  const isEmailBlocked = !bypassEmailChecks && emailStatus === "taken";

  const feedbackColor =
    emailStatus === "available"
      ? "#2e7d32"
      : emailStatus === "checking"
        ? "#555"
        : "#c62828";

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <ScrollView
        contentContainerStyle={[
          stylesl.container,
          { flexGrow: 1, justifyContent: "center" },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={stylesl.title}>
          {isAdminMode ? "Registrar Usuario" : "Crear Cuenta"}
        </Text>

        <Controller
          control={control}
          name="first_name"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[stylesl.input, errors.first_name && stylesl.inputError]}
              placeholder="Nombre"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
            />
          )}
        />
        {errors.first_name && (
          <Text style={stylesl.errorText}>{errors.first_name.message}</Text>
        )}

        <Controller
          control={control}
          name="last_name"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[stylesl.input, errors.last_name && stylesl.inputError]}
              placeholder="Apellido"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
            />
          )}
        />
        {errors.last_name && (
          <Text style={stylesl.errorText}>{errors.last_name.message}</Text>
        )}

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[
                stylesl.input,
                (errors.email || isEmailBlocked) && stylesl.inputError,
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
          <Text style={stylesl.errorText}>{errors.email.message}</Text>
        )}
        {!bypassEmailChecks && !errors.email && Boolean(emailFeedback) && (
          <Text style={{ color: feedbackColor, fontSize: 12, marginBottom: 8 }}>
            {emailFeedback}
          </Text>
        )}

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[stylesl.input, errors.password && stylesl.inputError]}
              placeholder="Contraseña"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              secureTextEntry
            />
          )}
        />
        {errors.password && (
          <Text style={stylesl.errorText}>{errors.password.message}</Text>
        )}

        <Controller
          control={control}
          name="confirm_password"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[
                stylesl.input,
                errors.confirm_password && stylesl.inputError,
              ]}
              placeholder="Confirmar Contraseña"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              secureTextEntry
            />
          )}
        />
        {errors.confirm_password && (
          <Text style={stylesl.errorText}>{errors.confirm_password.message}</Text>
        )}

        <Text style={{ marginVertical: 8, fontWeight: "600", color: "#333" }}>
          Tipo de Usuario:
        </Text>
        <Controller
          control={control}
          name="profile_type"
          render={({ field: { onChange, value } }) => (
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <TouchableOpacity
                style={[
                  stylesl.button,
                  {
                    flex: 1,
                    marginRight: 4,
                    backgroundColor: value === "turista" ? "#007AFF" : "#ccc",
                  },
                ]}
                onPress={() => onChange("turista")}
              >
                <Text style={stylesl.buttonText}>Turista</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  stylesl.button,
                  {
                    flex: 1,
                    marginHorizontal: isAdminMode ? 4 : 0,
                    marginLeft: isAdminMode ? 4 : 6,
                    backgroundColor: value === "posadero" ? "#007AFF" : "#ccc",
                  },
                ]}
                onPress={() => onChange("posadero")}
              >
                <Text style={stylesl.buttonText}>Posadero</Text>
              </TouchableOpacity>

              {isAdminMode && (
                <TouchableOpacity
                  style={[
                    stylesl.button,
                    {
                      flex: 1,
                      marginLeft: 4,
                      backgroundColor:
                        value === "administrador" ? "#007AFF" : "#ccc",
                    },
                  ]}
                  onPress={() => onChange("administrador")}
                >
                  <Text style={stylesl.buttonText}>Admin</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        />
        {errors.profile_type && (
          <Text style={stylesl.errorText}>{errors.profile_type.message}</Text>
        )}

        <TouchableOpacity
          style={[
            stylesl.button,
            (isSubmitting || isEmailBlocked) && { opacity: 0.7 },
          ]}
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting || isEmailBlocked}
        >
          <Text style={stylesl.buttonText}>
            {isSubmitting ? "Registrando..." : "Registrarse"}
          </Text>
        </TouchableOpacity>

        {!isAdminMode && onSwitchToLogin && (
          <TouchableOpacity
            style={stylesl.recoveryButton}
            onPress={onSwitchToLogin}
          >
            <Text style={stylesl.recoveryButtonText}>
              ¿Ya tienes una cuenta? Inicia sesión
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}