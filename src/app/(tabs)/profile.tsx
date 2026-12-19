// Resumen: Entrega el componente Profile completo leyendo avatarUri/profile_image_url y coverUri/banner_image_url desde la sesión, manteniendo la subida vía FormData hacia /profile/media y la carga segura de favoritos.
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import PasswordChange from "@/components/forms/auth/password-change";
import { globalStyles, stylesP } from "@/constants/global-styles";
import { Colors } from "@/constants/colors";
import { FONTS, RADIUS, SPACING } from "@/constants/theme";
import { useFavorites } from "@/context/favorites-context";
import api from "@/services/axios";

const DEFAULT_AVATAR =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQlHdPPI8C5YxDHDyNMr0jdmUCpXkkPW_bSUA&s";

const DEFAULT_COVER =
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80";

interface UserSession {
  id?: number | string;
  email?: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  profile_type?: string | null;
  avatarUri?: string;
  coverUri?: string;
  profile_image_url?: string | null;
  banner_image_url?: string | null;
}

interface FavoriteInnItem {
  id: string | number;
  name?: string;
  nombre?: string;
  state?: string;
  municipality?: string;
  ubicacion?: string;
  image?: string;
  imagen?: string;
}

const Profile = () => {
  const [userData, setUserData] = useState<UserSession | null>(null);
  const [email, setEmail] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [avatarUri, setAvatarUri] = useState<string>(DEFAULT_AVATAR);
  const [coverUri, setCoverUri] = useState<string>(DEFAULT_COVER);
  const [cargando, setCargando] = useState(true);
  const [actualizandoFoto, setActualizandoFoto] = useState<
    "avatar" | "cover" | null
  >(null);
  const [editandoPerfil, setEditandoPerfil] = useState(false);
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);

  const [inns, setInns] = useState<FavoriteInnItem[]>([]);
  const [cargandoFavoritos, setCargandoFavoritos] = useState(false);
  const [fullscreenImageUri, setFullscreenImageUri] = useState<string | null>(
    null
  );

  const { favorites } = useFavorites();

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const storedData = await SecureStore.getItemAsync("userSession");
        if (storedData && active) {
          const parsed = JSON.parse(storedData) as UserSession;
          const sessionUser =
            (parsed as { user?: UserSession })?.user || parsed;
          const resolvedAvatar =
            sessionUser.avatarUri || sessionUser.profile_image_url || "";
          const resolvedCover =
            sessionUser.coverUri || sessionUser.banner_image_url || "";

          setUserData(sessionUser);
          setEmail(sessionUser.email || "");
          setUsername(
            sessionUser.username ||
              [sessionUser.first_name, sessionUser.last_name]
                .filter(Boolean)
                .join(" ") ||
              ""
          );
          if (resolvedAvatar) {
            setAvatarUri(resolvedAvatar);
          }
          if (resolvedCover) {
            setCoverUri(resolvedCover);
          }
        }
      } catch (e) {
        console.error("Error al leer los datos de sesión:", e);
      } finally {
        if (active) {
          setCargando(false);
        }
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (cargando) {
      return;
    }

    let isMounted = true;

    async function loadFavoritesInns() {
      if (!favorites || favorites.length === 0) {
        if (isMounted) {
          setInns([]);
        }
        return;
      }

      try {
        if (isMounted) {
          setCargandoFavoritos(true);
        }
        const respuesta = await api.get("/inns");
        if (isMounted && respuesta.data?.success) {
          setInns(respuesta.data.data || []);
        }
      } catch (error) {
        if (isMounted) {
          console.error("Error al cargar favoritos en perfil:", error);
        }
      } finally {
        if (isMounted) {
          setCargandoFavoritos(false);
        }
      }
    }

    loadFavoritesInns();

    return () => {
      isMounted = false;
    };
  }, [cargando, favorites]);

  const favoriteData = useMemo(() => {
    const favIds = (favorites || []).map((id: string | number) =>
      id.toString()
    );
    return inns.filter((item) => favIds.includes(item.id.toString()));
  }, [inns, favorites]);

  if (cargando) {
    return (
      <View
        style={[
          globalStyles.safeArea,
          globalStyles.screenContainer,
          stylesP.centeredState,
        ]}
      >
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }

  if (showPasswordChange) {
    return (
      <PasswordChange
        onSuccess={() => setShowPasswordChange(false)}
        onCancel={() => setShowPasswordChange(false)}
      />
    );
  }

  const handlePickImage = async (target: "avatar" | "cover") => {
    try {
      setActualizandoFoto(target);

      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          "Permiso requerido",
          target === "avatar"
            ? "Necesitas permitir el acceso a tu galería para cambiar la foto de perfil."
            : "Necesitas permitir el acceso a tu galería para agregar o cambiar la imagen de fondo."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: target === "avatar" ? [1, 1] : [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        const mimeType = asset.mimeType || "image/jpeg";
        const extension = mimeType.split("/")[1] || "jpg";
        const fileName = asset.fileName || `${target}-${Date.now()}.${extension}`;

        const formData = new FormData();
        formData.append("field", target);
        if (userData?.id) {
          formData.append("userId", String(userData.id));
        }
        formData.append("file", {
          uri: asset.uri,
          name: fileName,
          type: mimeType,
        } as unknown as Blob);

        const token = await SecureStore.getItemAsync("userToken");
        const headers: Record<string, string> = {};
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }

        const response = await api.post("/profile/media", formData, {
          headers,
          transformRequest: (data, reqHeaders) => {
            if (reqHeaders && typeof reqHeaders === "object") {
              delete (reqHeaders as Record<string, unknown>)["Content-Type"];
            }
            return data;
          },
        });

        const uploadedUrl: string | undefined =
          response.data?.url ||
          response.data?.profile_image_url ||
          response.data?.banner_image_url;

        if (!response.data?.success || !uploadedUrl) {
          throw new Error(
            response.data?.message || "No se recibió la URL de la imagen."
          );
        }

        if (target === "avatar") {
          setAvatarUri(uploadedUrl);
        } else {
          setCoverUri(uploadedUrl);
        }

        const patch: Partial<UserSession> =
          target === "avatar"
            ? { avatarUri: uploadedUrl, profile_image_url: uploadedUrl }
            : { coverUri: uploadedUrl, banner_image_url: uploadedUrl };
        setUserData((prev) => (prev ? { ...prev, ...patch } : patch));

        const storedSession = await SecureStore.getItemAsync("userSession");
        if (storedSession) {
          const parsedSession = JSON.parse(storedSession);
          const currentUser = parsedSession?.user || parsedSession;
          const updatedUser = { ...currentUser, ...patch };
          const nextSession = parsedSession?.user
            ? { ...parsedSession, user: updatedUser }
            : updatedUser;
          await SecureStore.setItemAsync(
            "userSession",
            JSON.stringify(nextSession)
          );
        }
      }
    } catch (error) {
      console.error("Error al subir la imagen:", error);
      Alert.alert(
        "Error",
        target === "avatar"
          ? "No se pudo actualizar la foto de perfil."
          : "No se pudo actualizar la imagen de fondo."
      );
    } finally {
      setActualizandoFoto(null);
    }
  };

  const handleSaveProfile = async () => {
    const trimmedEmail = email.trim();
    const trimmedUsername = username.trim();

    if (!trimmedEmail) {
      Alert.alert(
        "Campo requerido",
        "El correo electrónico no puede estar vacío."
      );
      return;
    }

    try {
      setGuardandoPerfil(true);
      setEmail(trimmedEmail);
      setUsername(trimmedUsername);

      const updatedFields: Partial<UserSession> = {
        email: trimmedEmail,
        username: trimmedUsername,
        avatarUri,
        coverUri,
        profile_image_url: avatarUri,
        banner_image_url: coverUri,
      };

      setUserData((prev) => (prev ? { ...prev, ...updatedFields } : updatedFields));

      const storedSession = await SecureStore.getItemAsync("userSession");
      if (storedSession) {
        const parsedSession = JSON.parse(storedSession);
        const currentUser = parsedSession?.user || parsedSession;
        const updatedUser = { ...currentUser, ...updatedFields };
        const nextSession = parsedSession?.user
          ? { ...parsedSession, user: updatedUser }
          : updatedUser;
        await SecureStore.setItemAsync(
          "userSession",
          JSON.stringify(nextSession)
        );
      }

      setEditandoPerfil(false);
    } catch (error) {
      console.error("Error al guardar los datos del perfil:", error);
      Alert.alert("Error", "No se pudieron guardar los cambios del perfil.");
    } finally {
      setGuardandoPerfil(false);
    }
  };

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("userToken");
    await SecureStore.deleteItemAsync("userSession");
    router.replace("/auth-screen");
  };

  const fullName = [userData?.first_name, userData?.last_name]
    .filter(Boolean)
    .join(" ");

  const displayName =
    username.trim() || fullName || email.trim() || userData?.email || "Usuario";

  const displayHandle = username.trim()
    ? `@${username.trim().replace(/\s+/g, "").toLowerCase()}`
    : userData?.profile_type || "Viajero";

  const normalizedRole = String(userData?.profile_type ?? "")
    .trim()
    .toLowerCase();

  const isAdmin = normalizedRole === "administrador";
  const canAccessInnkeeperOptions = normalizedRole === "posadero" || isAdmin;

  return (
    <View style={[globalStyles.safeArea, globalStyles.screenContainer, {paddingTop: 0}]}>
      <ScrollView
        contentContainerStyle={stylesP.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={stylesP.coverWrapper}>
          <Pressable
            style={stylesP.coverPressable}
            onLongPress={() => setFullscreenImageUri(coverUri)}
            delayLongPress={250}
          >
            <Image
              style={stylesP.coverImage}
              source={coverUri}
              contentFit="cover"
              transition={800}
            />
            <View style={stylesP.coverScrim} />
          </Pressable>

          {actualizandoFoto === "cover" && (
            <View style={stylesP.coverLoadingOverlay}>
              <ActivityIndicator color={Colors.onPrimary} />
            </View>
          )}

          <Pressable
            onPress={() => handlePickImage("cover")}
            disabled={actualizandoFoto !== null}
            style={({ pressed }) => [
              stylesP.coverActionBtn,
              pressed && stylesP.btnPressed,
            ]}
          >
            <Text style={stylesP.coverActionText}>
              {actualizandoFoto === "cover"
                ? "Cambiando fondo..."
                : "Editar fondo"}
            </Text>
          </Pressable>
        </View>

        <View style={stylesP.tiktokBody}>
          <View style={stylesP.avatarHeaderRow}>
            <Pressable
              onPress={() => handlePickImage("avatar")}
              onLongPress={() => setFullscreenImageUri(avatarUri)}
              delayLongPress={250}
              disabled={actualizandoFoto !== null}
              style={({ pressed }) => [
                stylesP.avatarWrapper,
                pressed && stylesP.avatarPressed,
              ]}
            >
              <Image
                style={stylesP.avatarImage}
                source={avatarUri}
                contentFit="cover"
                transition={1000}
              />

              {actualizandoFoto === "avatar" && (
                <View style={stylesP.avatarLoadingOverlay}>
                  <ActivityIndicator color={Colors.onPrimary} />
                </View>
              )}

              <View style={stylesP.plusBadge}>
                <Text style={stylesP.plusBadgeText}>+</Text>
              </View>
            </Pressable>

            <View
              style={[
                globalStyles.badge,
                globalStyles.badgeSuccess,
                stylesP.statusBadge,
              ]}
            >
              <Text style={globalStyles.badgeSuccessText}>Cuenta activa</Text>
            </View>
          </View>

          <View style={stylesP.nameSection}>
            <Text
              style={[globalStyles.heroTitle, stylesP.displayName]}
              numberOfLines={1}
              allowFontScaling
            >
              {displayName}
            </Text>
            <Text style={stylesP.handleText} numberOfLines={1}>
              {displayHandle}
            </Text>
          </View>

          {!editandoPerfil && (
            <View style={stylesP.tiktokActionsRow}>
              <Pressable
                onPress={() => setEditandoPerfil(true)}
                style={({ pressed }) => [
                  stylesP.tiktokEditBtn,
                  stylesP.flexOne,
                  pressed && stylesP.btnPressed,
                ]}
              >
                <Text style={stylesP.tiktokEditBtnText}>Editar perfil</Text>
              </Pressable>
            </View>
          )}

          {editandoPerfil ? (
            <View style={[globalStyles.posadaCard, stylesP.cardBox]}>
              <Text style={globalStyles.cardTitle}>Editar datos de cuenta</Text>

              <View style={stylesP.fieldGroup}>
                <Text style={globalStyles.subtitle}>Username</Text>
                <TextInput
                  value={username}
                  onChangeText={setUsername}
                  placeholder="Ingresa tu nombre de usuario"
                  placeholderTextColor={Colors.textSecondary}
                  style={[globalStyles.inputField, stylesP.inputSpacing]}
                  autoCapitalize="none"
                />
              </View>

              <View style={stylesP.fieldGroup}>
                <Text style={globalStyles.subtitle}>Email</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Ingresa tu correo electrónico"
                  placeholderTextColor={Colors.textSecondary}
                  style={[globalStyles.inputField, stylesP.inputSpacing]}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={stylesP.editActionsRow}>
                <Pressable
                  onPress={() => setEditandoPerfil(false)}
                  disabled={guardandoPerfil}
                  style={({ pressed }) => [
                    stylesP.tiktokEditBtn,
                    stylesP.flexOne,
                    pressed && stylesP.btnPressed,
                  ]}
                >
                  <Text style={stylesP.tiktokEditBtnText}>Cancelar</Text>
                </Pressable>

                <Pressable
                  onPress={handleSaveProfile}
                  disabled={guardandoPerfil}
                  style={({ pressed }) => [
                    globalStyles.btnPrimary,
                    stylesP.flexOne,
                    stylesP.compactBtn,
                    pressed && stylesP.btnPressed,
                  ]}
                >
                  <Text style={globalStyles.btnPrimaryText}>
                    {guardandoPerfil ? "Guardando..." : "Guardar"}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={[globalStyles.posadaCard, stylesP.cardBox]}>
              <View style={[globalStyles.rowBetween, stylesP.infoRow]}>
                <Text style={globalStyles.subtitle}>Nombre</Text>
                <Text style={globalStyles.cardTitle} numberOfLines={1}>
                  {fullName || username.trim() || "Sin asignar"}
                </Text>
              </View>

              <View style={[globalStyles.rowBetween, stylesP.infoRow]}>
                <Text style={globalStyles.subtitle}>Email</Text>
                <Text style={globalStyles.cardTitle} numberOfLines={1}>
                  {email.trim() || userData?.email || "Sin asignar"}
                </Text>
              </View>

              {userData?.profile_type && (
                <View style={[globalStyles.rowBetween, stylesP.infoRowLast]}>
                  <Text style={globalStyles.subtitle}>Rol</Text>
                  <Text style={globalStyles.cardTitle} numberOfLines={1}>
                    {userData.profile_type}
                  </Text>
                </View>
              )}
            </View>
          )}

          <View style={stylesP.cardBox}>
            <View style={{ gap: SPACING.sm }}>
              <Pressable
                onPress={() => router.push("/user-reservations")}
                style={({ pressed }) => [
                  stylesP.tiktokEditBtn,
                  pressed && stylesP.btnPressed,
                ]}
              >
                <Text style={stylesP.tiktokEditBtnText}>Mis Reservaciones</Text>
              </Pressable>

              {canAccessInnkeeperOptions && (
                <>
                  <Pressable
                    onPress={() => router.push("/innkeeper-reservations")}
                    style={({ pressed }) => [
                      stylesP.tiktokEditBtn,
                      {
                        backgroundColor: Colors.tertiaryContainer,
                        borderColor: Colors.tertiary,
                      },
                      pressed && stylesP.btnPressed,
                    ]}
                  >
                    <Text
                      style={[
                        stylesP.tiktokEditBtnText,
                        { color: Colors.onTertiary, fontFamily: FONTS.bold },
                      ]}
                    >
                      Revisiones Pendientes
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => router.push("/adding-form")}
                    style={({ pressed }) => [
                      stylesP.tiktokEditBtn,
                      pressed && stylesP.btnPressed,
                    ]}
                  >
                    <Text style={stylesP.tiktokEditBtnText}>Añadir Posada</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => router.push("/user-elements")}
                    style={({ pressed }) => [
                      stylesP.tiktokEditBtn,
                      pressed && stylesP.btnPressed,
                    ]}
                  >
                    <Text style={stylesP.tiktokEditBtnText}>Mis Elementos</Text>
                  </Pressable>
                </>
              )}

              {isAdmin && (
                <Pressable
                  onPress={() => router.push("/administration")}
                  style={({ pressed }) => [
                    stylesP.tiktokEditBtn,
                    pressed && stylesP.btnPressed,
                  ]}
                >
                  <Text style={stylesP.tiktokEditBtnText}>
                    Panel de Administración
                  </Text>
                </Pressable>
              )}

              <Pressable
                onPress={() => setShowPasswordChange(true)}
                style={({ pressed }) => [
                  stylesP.tiktokEditBtn,
                  pressed && stylesP.btnPressed,
                ]}
              >
                <Text style={stylesP.tiktokEditBtnText}>
                  Cambiar Contraseña
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={stylesP.favoritesSection}>
            <View style={[globalStyles.rowBetween, stylesP.favoritesHeader]}>
              <Text style={globalStyles.sectionTitle}>Mis Favoritos</Text>
              <Text style={stylesP.favoritesCountBadge}>
                {favoriteData.length}{" "}
                {favoriteData.length === 1 ? "posada" : "posadas"}
              </Text>
            </View>

            {cargandoFavoritos ? (
              <View style={[globalStyles.posadaCard, stylesP.favoritesEmptyCard]}>
                <ActivityIndicator color={Colors.primary} />
              </View>
            ) : favoriteData.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={stylesP.favoritesScroll}
              >
                {favoriteData.map((fav) => {
                  const favImage = fav.image || fav.imagen || DEFAULT_COVER;
                  const favTitle =
                    fav.name || fav.nombre || `Posada #${fav.id}`;
                  const favLocation =
                    fav.ubicacion ||
                    [fav.municipality, fav.state].filter(Boolean).join(", ") ||
                    "Destino favorito";

                  return (
                    <Pressable
                      key={`profile-fav-${fav.id}`}
                      onLongPress={() => setFullscreenImageUri(favImage)}
                      delayLongPress={250}
                      style={({ pressed }) => [
                        globalStyles.posadaCard,
                        stylesP.favoriteCard,
                        pressed && stylesP.btnPressed,
                      ]}
                    >
                      <Image
                        source={favImage}
                        style={stylesP.favoriteImage}
                        contentFit="cover"
                        transition={500}
                      />
                      <View style={stylesP.favoriteBody}>
                        <Text style={globalStyles.cardTitle} numberOfLines={1}>
                          {favTitle}
                        </Text>
                        <Text
                          style={[globalStyles.subtitle, stylesP.favoriteSub]}
                          numberOfLines={1}
                        >
                          {favLocation}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>
            ) : (
              <View style={[globalStyles.posadaCard, stylesP.favoritesEmptyCard]}>
                <Text style={globalStyles.cardTitle}>
                  Aún no tienes favoritos
                </Text>
                <Text style={[globalStyles.subtitle, stylesP.emptySubtext]}>
                  Marca posadas como favoritas para verlas aquí.
                </Text>
              </View>
            )}
          </View>

          <Pressable
            style={({ pressed }) => [
              stylesP.oceanPrimaryBtn,
              stylesP.logoutButton,
              pressed && stylesP.btnPressed,
            ]}
            onPress={handleLogout}
          >
            <Text style={stylesP.oceanPrimaryBtnText}>Log Out</Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal
        visible={fullscreenImageUri !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setFullscreenImageUri(null)}
      >
        <View style={stylesP.fullscreenBackdrop}>
          <Pressable
            style={stylesP.fullscreenCloseBtn}
            onPress={() => setFullscreenImageUri(null)}
          >
            <Text style={stylesP.fullscreenCloseText}>✕ Cerrar</Text>
          </Pressable>

          {fullscreenImageUri && (
            <Pressable
              style={stylesP.fullscreenImageArea}
              onPress={() => setFullscreenImageUri(null)}
            >
              <Image
                source={fullscreenImageUri}
                style={stylesP.fullscreenImage}
                contentFit="contain"
                transition={300}
              />
            </Pressable>
          )}
        </View>
      </Modal>
    </View>
  );
};

export default Profile;