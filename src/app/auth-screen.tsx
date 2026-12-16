// Resumen: Renderiza AuthScreen centrado sobre el color sólido de screenWrapper con las vistas de autenticación activas.
import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { FormStyles } from "@/constants/global-styles";
import Login, { type LoginPayload } from "@/components/forms/auth/login";
import Register from "@/components/forms/auth/register";
import RestorePassword from "@/components/forms/auth/restore-password";

type AuthView = "login" | "register" | "restore-password";

export default function AuthScreen() {
  const [view, setView] = useState<AuthView>("login");

  const handleLoginSuccess = async ({ token, data }: LoginPayload) => {
    await SecureStore.setItemAsync("userToken", token);
    if (data) {
      await SecureStore.setItemAsync("userSession", JSON.stringify(data));
    }
    router.replace("/(tabs)/home");
  };

  return (
    <View style={[FormStyles.keyboardAvoid, FormStyles.screenWrapper]}>
      {view === "login" && (
        <Login
          onSuccess={handleLoginSuccess}
          onSwitchToRegister={() => setView("register")}
          onSwitchToRestorePassword={() => setView("restore-password")}
        />
      )}

      {view === "register" && (
        <Register
          onSuccess={() => setView("login")}
          onSwitchToLogin={() => setView("login")}
        />
      )}

      {view === "restore-password" && (
        <RestorePassword
          onSuccess={() => setView("login")}
          onBack={() => setView("login")}
        />
      )}
    </View>
  );
}