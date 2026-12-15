import { ProfileStyle } from "@/constants/global-styles";
import PasswordChange from "@/components/forms/auth/password-change";
import { Image } from "expo-image";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
} from "react-native";

interface UserSession {
  id?: number;
  email?: string;
  first_name?: string;
  last_name?: string;
  profile_type?: string | null;
}

const Profile = () => {
  const [userData, setUserData] = useState<UserSession | null>(null);
  const [cargando, setCargando] = useState(true);
  const [showPasswordChange, setShowPasswordChange] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const storedData = await SecureStore.getItemAsync("userSession");
        if (storedData) {
          setUserData(JSON.parse(storedData));
        }
      } catch (e) {
        console.error("Error al leer los datos de sesión:", e);
      } finally {
        setCargando(false);
      }
    }
    loadData();
  }, []);

  if (cargando) {
    return <ActivityIndicator />;
  }

  if (showPasswordChange) {
    return (
      <PasswordChange
        onSuccess={() => setShowPasswordChange(false)}
        onCancel={() => setShowPasswordChange(false)}
      />
    );
  }

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("userToken");
    await SecureStore.deleteItemAsync("userSession");
    router.replace("/auth-screen");
  };

  const fullName = [userData?.first_name, userData?.last_name]
    .filter(Boolean)
    .join(" ") || "Usuario";

  const normalizedRole = String(userData?.profile_type ?? "")
    .trim()
    .toLowerCase();

  const isAdmin = normalizedRole === "administrador";
  const canAccessInnkeeperOptions =
    normalizedRole === "posadero" || isAdmin;

  return (
    <View style={ProfileStyle.global}>
      <Image
        style={[ProfileStyle.image]}
        source="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQlHdPPI8C5YxDHDyNMr0jdmUCpXkkPW_bSUA&s"
        contentFit="cover"
        transition={1000}
      />
      <View style={ProfileStyle.userInfo}>
        <View style={{ flexDirection: "row", flexGrow: 100 }}>
          <Text style={ProfileStyle.Name} numberOfLines={1} allowFontScaling>
            {fullName}
          </Text>
        </View>
        <View>
          <Text style={ProfileStyle.GeneralText}>
            {userData?.email || "Sin correo registrado"}
          </Text>
          {userData?.profile_type && (
            <Text style={ProfileStyle.GeneralText}>
              Rol: {userData.profile_type}
            </Text>
          )}
        </View>

        <Pressable
          style={ProfileStyle.pressable}
          onPress={() => router.push("/user-reservations")}
        >
          <Text style={ProfileStyle.GeneralText}>Mis Reservaciones</Text>
        </Pressable>

        {canAccessInnkeeperOptions && (
          <>
            <Pressable
              style={({ pressed }) => [
                ProfileStyle.pressable,
                {
                  backgroundColor: "#b45309",
                  borderWidth: 1,
                  borderColor: "#fbbf24",
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
              ]}
              onPress={() => router.push("/innkeeper-reservations")}
            >
              <Text style={[ProfileStyle.GeneralText, { fontWeight: "700", color: "#fffbeb" }]}>
                Revisiones Pendientes
              </Text>
            </Pressable>

            <Pressable
              style={ProfileStyle.pressable}
              onPress={() => router.push("/adding-form")}
            >
              <Text style={ProfileStyle.GeneralText}>Añadir Posada</Text>
            </Pressable>

            <Pressable
              style={ProfileStyle.pressable}
              onPress={() => router.push("/user-elements")}
            >
              <Text style={ProfileStyle.GeneralText}>Mis Elementos</Text>
            </Pressable>
          </>
        )}

        {isAdmin && (
          <Pressable
            style={ProfileStyle.pressable}
            onPress={() => router.push("/administration")}
          >
            <Text style={ProfileStyle.GeneralText}>Panel de Administración</Text>
          </Pressable>
        )}

        <Pressable
          style={ProfileStyle.pressable}
          onPress={() => setShowPasswordChange(true)}
        >
          <Text style={ProfileStyle.GeneralText}>Cambiar Contraseña</Text>
        </Pressable>

        <Pressable style={ProfileStyle.pressable} onPress={handleLogout}>
          <Text style={ProfileStyle.GeneralText}>Log Out</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default Profile;