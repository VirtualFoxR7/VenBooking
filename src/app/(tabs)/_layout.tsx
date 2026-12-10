// Resumen: Layout de pestañas nativas que lee "userSession" desde SecureStore y habilita el Trigger de administration solo si el perfil corresponde a un administrador.
import { useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { Colors } from "@/constants/theme";
import { Host } from "@expo/ui";
import { Styletx } from "@/constants/global-styles";
import { NativeTabs } from "expo-router/unstable-native-tabs";
import { GestureHandlerRootView } from "react-native-gesture-handler";

const ADMIN_ROLE_VALUES = new Set([
  "admin",
  "administrator",
  "administrador",
]);

const checkIsAdminProfile = (rawSession: string | null): boolean => {
  if (!rawSession) return false;

  try {
    const session = JSON.parse(rawSession);
    const currentUser = session?.user || session;
    if (!currentUser || typeof currentUser !== "object") return false;

    if (currentUser.is_admin === true || currentUser.isAdmin === true) {
      return true;
    }

    const rawRole = String(
      currentUser.profile_type ??
        currentUser.profileType ??
        currentUser.role ??
        currentUser.user_type ??
        ""
    )
      .trim()
      .toLowerCase();

    return ADMIN_ROLE_VALUES.has(rawRole);
  } catch {
    return false;
  }
};

//TODO: Quitar los md por require
export default function TabLayout() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;

    const verifyAdminSession = async () => {
      try {
        const rawSession = await SecureStore.getItemAsync("userSession");
        if (active) {
          setIsAdmin(checkIsAdminProfile(rawSession));
        }
      } catch (error) {
        console.error("Error al verificar sesión de administrador:", error);
        if (active) {
          setIsAdmin(false);
        }
      }
    };

    verifyAdminSession();

    return () => {
      active = false;
    };
  }, []);

  return (
    <Host style={Styletx.global}>
      <GestureHandlerRootView>
        <NativeTabs
          backgroundColor={Colors.light.backgroundElement}
          indicatorColor={Colors.light.secondary}
          rippleColor={Colors.light.secondary}
          shadowColor={Colors.light.backgroundSelected}
          iconColor={Colors.light.primary}
        >
          <NativeTabs.Trigger name="home">
            <NativeTabs.Trigger.Label>home</NativeTabs.Trigger.Label>
            <NativeTabs.Trigger.Icon md={"home"} />
          </NativeTabs.Trigger>

          <NativeTabs.Trigger name="explore">
            <NativeTabs.Trigger.Label>explore</NativeTabs.Trigger.Label>
            <NativeTabs.Trigger.Icon md={"search"} />
          </NativeTabs.Trigger>

          <NativeTabs.Trigger name="profile">
            <NativeTabs.Trigger.Label>profile</NativeTabs.Trigger.Label>
            <NativeTabs.Trigger.Icon md={"user_attributes"} />
          </NativeTabs.Trigger>

          {isAdmin && (
            <NativeTabs.Trigger name="administration">
              <NativeTabs.Trigger.Label>admin</NativeTabs.Trigger.Label>
              <NativeTabs.Trigger.Icon md={"admin_panel_settings"} />
            </NativeTabs.Trigger>
          )}
        </NativeTabs>
      </GestureHandlerRootView>
    </Host>
  );
}