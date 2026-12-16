// Resumen: Integra SafeAreaProvider y SafeAreaView en RootLayout para respetar el tamaño de la barra de notificaciones y las zonas seguras en carga y navegación.
import { useEffect, useState } from "react";
import { Stack, router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { ActivityIndicator } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { FormStyles } from "@/constants/global-styles";
import { FavoritesProvider } from "@/context/favorites-context";

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      try {
        const token = await SecureStore.getItemAsync("userToken");

        if (token) {
          router.replace("/(tabs)/home");
        } else {
          router.replace("/auth-screen");
        }
      } catch (e) {
        console.error("Error al verificar autenticación", e);
      } finally {
        setIsReady(true);
      }
    }
    checkAuth();
  }, []);

  if (!isReady) {
    return (
      <SafeAreaProvider>
        <SafeAreaView
          edges={["top", "bottom"]}
          style={[FormStyles.keyboardAvoid, FormStyles.screenWrapper]}
        >
          <ActivityIndicator size="large" color={Colors.primary} />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <FavoritesProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Colors.background },
          }}
        >
          <Stack.Screen name="auth-screen" />
          <Stack.Screen name="(tabs)" />
        </Stack>
      </FavoritesProvider>
    </SafeAreaProvider>
  );
}