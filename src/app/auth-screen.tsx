// Resumen: Pantalla única que alterna entre Login, Register y PasswordChange sin cambiar de ruta para login y registro.
import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import Login, { type LoginPayload } from "@/components/forms/auth/login";
import Register from "@/components/forms/auth/register";
import PasswordChange from "@/components/forms/auth/password-change";

type AuthView = "login" | "register" | "password-change";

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
    <View style={{ flex: 1 }}>
      {view === "login" && (
        <Login
          onSuccess={handleLoginSuccess}
          onSwitchToRegister={() => setView("register")}
          onSwitchToPasswordChange={() => setView("password-change")}
        />
      )}

      {view === "register" && (
        <Register
          onSuccess={() => setView("login")}
          onSwitchToLogin={() => setView("login")}
        />
      )}

      {view === "password-change" && (
        <PasswordChange
          onSuccess={() => setView("login")}
          onCancel={() => setView("login")}
        />
      )}
    </View>
  );
}