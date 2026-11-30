import { globalStyles } from "@/constants/global-styles";
import { COLORS, FONTS, RADIUS, SPACING } from "@/constants/theme";
import { useFavorites } from "@/context/favorites-context";
import api from "@/services/axios";
import { stylesP } from "@/constants/global-styles";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const DEFAULT_AVATAR =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQlHdPPI8C5YxDHDyNMr0jdmUCpXkkPW_bSUA&s";

const DEFAULT_COVER =
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80";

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

const profile = () => {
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

  const [inns, setInns] = useState<FavoriteInnItem[]>([]);
  const [cargandoFavoritos, setCargandoFavoritos] = useState(false);
  const [fullscreenImageUri, setFullscreenImageUri] = useState<string | null>(
    null
  );

  const { favorites } = useFavorites();

  useEffect(() => {
    async function loadData() {
      try {
        const storedData = await SecureStore.getItemAsync("userData");
        if (storedData) {
          const user = JSON.parse(storedData);
          setEmail(user.email || "");
          setUsername(user.username || "");
          if (user.avatarUri) {
            setAvatarUri(user.avatarUri);
          }
          if (user.coverUri) {
            setCoverUri(user.coverUri);
          }
        }
      } catch (e) {
        console.error("error al leer el dato", e);
      } finally {
        setCargando(false);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadFavoritesInns() {
      if (!favorites || favorites.length === 0) {
        if (isMounted) {
          setInns([]);
        }
        return;
      }

      try {
        setCargandoFavoritos(true);
        const respuesta = await api.get("/inns");
        if (isMounted && respuesta.data?.success) {
          setInns(respuesta.data.data || []);
        }
      } catch (error) {
        console.error("Error al cargar favoritos en perfil:", error);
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
  }, [favorites]);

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
        <ActivityIndicator color={COLORS.primary} />
      </View>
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
        const nuevaUri = result.assets[0].uri;

        if (target === "avatar") {
          setAvatarUri(nuevaUri);
        } else {
          setCoverUri(nuevaUri);
        }

        const storedData = await SecureStore.getItemAsync("userData");
        const currentUser = storedData ? JSON.parse(storedData) : {};
        await SecureStore.setItemAsync(
          "userData",
          JSON.stringify({
            ...currentUser,
            ...(target === "avatar"
              ? { avatarUri: nuevaUri }
              : { coverUri: nuevaUri }),
          })
        );
      }
    } catch (error) {
      console.error("Error al seleccionar la imagen:", error);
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

      const storedData = await SecureStore.getItemAsync("userData");
      const currentUser = storedData ? JSON.parse(storedData) : {};

      await SecureStore.setItemAsync(
        "userData",
        JSON.stringify({
          ...currentUser,
          email: trimmedEmail,
          username: trimmedUsername,
          avatarUri,
          coverUri,
        })
      );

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
    router.replace("/login");
  };

  const displayName = username.trim() || email.trim() || "Viajero";
  const displayHandle = username.trim()
    ? `@${username.trim().replace(/\s+/g, "").toLowerCase()}`
    : "Viajero";

  return (
    <View style={[globalStyles.safeArea, globalStyles.screenContainer]}>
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
              <ActivityIndicator color={COLORS.textInverse} />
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
                  <ActivityIndicator color={COLORS.textInverse} />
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
                  placeholderTextColor={COLORS.textSecondary}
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
                  placeholderTextColor={COLORS.textSecondary}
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
                <Text style={globalStyles.subtitle}>Username</Text>
                <Text style={globalStyles.cardTitle} numberOfLines={1}>
                  {username.trim() || "Sin asignar"}
                </Text>
              </View>

              <View style={[globalStyles.rowBetween, stylesP.infoRowLast]}>
                <Text style={globalStyles.subtitle}>Email</Text>
                <Text style={globalStyles.cardTitle} numberOfLines={1}>
                  {email.trim() || "Sin asignar"}
                </Text>
              </View>
            </View>
          )}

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
                <ActivityIndicator color={COLORS.primary} />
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



export default profile;