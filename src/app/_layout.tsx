import { useEffect, useState } from "react";
import { Stack, router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { View, ActivityIndicator } from "react-native";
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
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <FavoritesProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="auth-screen" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </FavoritesProvider>
  );
}