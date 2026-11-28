// Resumen: Guarda el objeto parseado de SecureStore en el estado userData y lo reutiliza para mostrar el correo y condicionar el botón de posadero.
import { ProfileStyle } from "@/constants/global-styles";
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

interface StoredUserData {
  email?: string;
  profile_type?: string;
}

const profile = () => {
  const [userData, setUserData] = useState<StoredUserData | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const storedData = await SecureStore.getItemAsync("userData");
        if (storedData) {
          const parsedUser: StoredUserData = JSON.parse(storedData);
          setUserData(parsedUser);
        }
      } catch (e) {
        console.error("error al leer el dato", e);
      } finally {
        setCargando(false);
      }
    }
    loadData();
  }, []);

  if (cargando) {
    return <ActivityIndicator />;
  }

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("userToken");
    await SecureStore.deleteItemAsync("userData");
    router.replace("/login");
  };

  return (
    <View style={ProfileStyle.global}>
      <Image
        style={[ProfileStyle.image]}
        source="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQlHdPPI8C5YxDHDyNMr0jdmUCpXkkPW_bSUA&s"
        //TODO: Cambiar el source
        contentFit="cover"
        transition={1000}
      ></Image>
      <View style={ProfileStyle.userInfo}>
        <View style={{ flexDirection: "row", flexGrow: 100 }}>
          <Text style={ProfileStyle.Name} numberOfLines={1} allowFontScaling>
            {userData?.email ?? ""}
          </Text>
        </View>
        <View>
          <Text style={ProfileStyle.GeneralText}>Username</Text>
          <Text style={ProfileStyle.GeneralText}>Email</Text>
        </View>

        {userData?.profile_type === "posadero" && (
          <Pressable
            style={ProfileStyle.pressable}
            onPress={() => router.push("/adding-form")}
          >
            <Text style={ProfileStyle.GeneralText}>Añadir Posada</Text>
          </Pressable>
        )}

        <Pressable style={ProfileStyle.pressable} onPress={handleLogout}>
          <Text style={ProfileStyle.GeneralText}>Log Out</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default profile;