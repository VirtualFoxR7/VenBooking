// Resumen: Fusiona global-styles.ts manteniendo los estilos añadidos de palanca-branch (globalStyles, stylesg, stylesP, stylesE) y conservando AdminStyles de master, con prioridad para los estilos de palanca-branch.
import { Platform, StatusBar, StyleSheet } from "react-native";
import { Colors } from "./colors";
import { COLORS, FONTS, RADIUS, SPACING } from "./theme";

const Values = {
  Radius: 10,

  Padding: 10,
  HalfPadding: 5,
  DoublePadding: 20,

  Margin: 10,
  HalfMargin: 5,
  DoubleMargin: 20,

  TitleSize: 30,

  borderWith: 2,
};

export const GlobalStyles = StyleSheet.create({
  Accent: {
    color: Colors.secondary,
    fontWeight: "bold",
  },
});

export const InventoryStyles = StyleSheet.create({
  fullContainer: {
    flexDirection: "row",
    backgroundColor: Colors.backgroundElement,
    flexGrow: 100,
    margin: Values.Margin,
    padding: Values.Padding,
    borderRadius: Values.DoubleMargin + Values.HalfPadding,
    maxHeight: 250,
    maxWidth: "100%",
  },
  fullContainerPressed: {
    backgroundColor: Colors.backgroundSelected,
    transform: [{ scale: 1 }],
  },
  fullImage: {
    width: 100,
    height: 100,
    position: "relative",
    margin: Values.HalfMargin / 2,
    padding: 0,
    borderRadius: Values.DoublePadding,
  },
  fullMainTextView: {
    marginLeft: Values.Margin,
    maxWidth: 200,
    maxHeight: 100,
    padding: 0,
  },
  fullTitleText: {
    fontSize: 25,
    fontWeight: "bold",
    color: Colors.primary,
  },
  fullInfoView: {
    flexGrow: 100,
    paddingLeft: Values.Margin + Values.HalfPadding,
    paddingTop: 0,
  },
  fullDescriptionText: {
    display: "flex",
  },

  minimalContainer: {
    flexDirection: "column",
    backgroundColor: Colors.backgroundElement,
    flexGrow: 0,
    margin: Values.Margin,
    padding: 0,
    borderRadius: Values.Radius,
    maxHeight: 220,
    maxWidth: 220,
  },
  minimalContainerPressed: {
    backgroundColor: Colors.backgroundSelected,
    transform: [{ scale: 0.98 }],
  },
  minimalImage: {
    width: 200,
    height: 100,
    position: "relative",
    margin: Values.Margin,
    padding: Values.Padding,
    borderRadius: Values.Radius,
  },
  minimalMainTextView: {
    marginLeft: 0,
    maxWidth: 220,
    maxHeight: 120,
    padding: Values.Padding,
  },
  minimalTitleText: {
    fontSize: Values.TitleSize,
    fontWeight: "bold",
    color: Colors.primary,
  },
  minimalInfoView: {
    flexGrow: 0,
    paddingLeft: 0,
    paddingTop: Values.HalfMargin,
  },
  minimalDescriptionText: {
    display: "none",
  },
});

export const PressableStyles = StyleSheet.create({
  notPressed: {
    maxWidth: 220,
    width: 220,
    backgroundColor: Colors.backgroundElement,
    margin: Values.Margin,
    borderRadius: Values.Radius,
  },
  pressed: {
    backgroundColor: Colors.backgroundSelected,
    transform: [{ scale: 0.98 }],
  },

  FilterChipsS: {
    backgroundColor: Colors.secondary,
    margin: Values.HalfMargin,
    padding: Values.HalfPadding,
    borderRadius: Values.Radius,
  },

  FilterChipsUnS: {},
});

export const DetailsStyles = StyleSheet.create({
  General: {
    flex: 1,
    marginTop: 35,
    backgroundColor: Colors.background,
  },

  Image: {
    height: 200,
    margin: Values.DoubleMargin,
    borderRadius: Values.Radius,
  },

  Title: {
    fontSize: Values.TitleSize,
    fontWeight: "bold",
    color: Colors.primary,

    marginRight: Values.DoubleMargin,
  },
});

export const ProfileStyle = StyleSheet.create({
  global: {
    paddingLeft: 10,
    paddingRight: 10,
  },

  GeneralText: {
    color: Colors.primary,
  },

  Name: {
    fontWeight: "black",
    fontSize: 30,
    color: Colors.primary,
  },

  image: {
    width: 100,
    height: 100,
    position: "relative",
    margin: 2.5,
    borderRadius: 100,
  },

  userInfo: {
    backgroundColor: Colors.backgroundElement,

    borderTopWidth: Values.borderWith,
    borderRightWidth: Values.borderWith,
    borderLeftWidth: Values.borderWith,

    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,

    borderColor: Colors.backgroundSelected,

    paddingBottom: 1000,
    paddingLeft: 10,
  },

  pressable: {
    color: Colors.tertiary,
    backgroundColor: Colors.secondary,

    height: 25,
    width: 100,
    borderRadius: 100,

    alignItems: "center",
    alignSelf: "center",
    marginLeft: 140,
  },
});

export const styles = StyleSheet.create({
  boton: {
    backgroundColor: "#10b981",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 8,
  },
  texto: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export const styless = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 15,
    borderRadius: 8,
    marginBottom: 5,
  },
  inputError: { borderColor: "red" },
  errorText: { color: "red", marginBottom: 10 },
  button: {
    backgroundColor: Colors.secondary,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  buttonDisabled: { backgroundColor: "#a1caff" },
  buttonText: { color: "#fff", fontWeight: "bold" },
  cancelButton: { padding: 15, alignItems: "center", marginTop: 10 },
  cancelButtonText: { color: Colors.tertiary, fontWeight: "bold" },
});

export const stylesSheets = StyleSheet.create({
  image: {
    width: 300,
    height: 150,
    alignSelf: "center",
    alignItems: "center",
    position: "relative",
    margin: 2.5,
    borderRadius: 20,
  },
  MainTextView: {
    marginLeft: 10,
    maxWidth: 200,
    maxHeight: 100,
  },
  TitleText: {
    fontSize: 25,
    fontWeight: "bold",
    color: Colors.text,
  },
  InfoView: {
    flexGrow: 100,
    paddingLeft: 15,
    flexShrink: 1,
  },
});

export const stylesl = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 15,
    borderRadius: 8,
    marginBottom: 5,
  },
  inputError: { borderColor: "red" },
  errorText: { color: "red", marginBottom: 10 },
  button: {
    backgroundColor: Colors.secondary,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold" },

  recoveryButton: {
    marginTop: 15,
    alignItems: "center",
  },
  recoveryButtonText: {
    color: Colors.tertiary,
    fontSize: 14,
    fontWeight: "500",
  },
});

export const Styletx = StyleSheet.create({
  global: {
    flex: 1,
    backgroundColor: Colors.background,
    color: Colors.text,
    marginTop: 35,
  },
});

export const globalStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  screenContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentPadding: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowCenter: {
    flexDirection: "row",
    alignItems: "center",
  },

  heroTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 28,
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  cardTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  priceText: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    color: COLORS.secondary,
  },
  priceUnit: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: SPACING.sm,
  },
  chipActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  chipText: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: COLORS.textInverse,
  },

  posadaCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  posadaCardImage: {
    width: "100%",
    height: 210,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
  },
  posadaCardBody: {
    padding: SPACING.md,
  },

  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    height: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  inputField: {
    fontFamily: FONTS.regular,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    height: 52,
    fontSize: 15,
    color: COLORS.textPrimary,
  },

  btnPrimary: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  btnPrimaryText: {
    fontFamily: FONTS.bold,
    color: COLORS.textInverse,
    fontSize: 15,
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  badgeSuccess: {
    backgroundColor: COLORS.successBg,
  },
  badgeSuccessText: {
    fontFamily: FONTS.bold,
    color: COLORS.success,
    fontSize: 12,
  },
});

const stylesg = StyleSheet.create({
  centeredState: {
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingBottom: SPACING.lg,
  },
  coverWrapper: {
    position: "relative",
    width: "100%",
    height: 150,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    overflow: "hidden",
  },
  coverImage: {
    width: "100%",
    height: "100%",
  },
  coverLoadingOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  coverActionBtn: {
    position: "absolute",
    right: SPACING.sm,
    bottom: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  coverActionText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: "600",
  },
  profileCardBody: {
    padding: SPACING.md,
  },
  avatarSection: {
    alignItems: "center",
    marginTop: -56,
    marginBottom: SPACING.md,
  },
  avatarWrapper: {
    position: "relative",
    width: 112,
    height: 112,
    borderRadius: RADIUS.full,
  },
  avatarPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  avatarImage: {
    width: 112,
    height: 112,
    borderRadius: RADIUS.full,
    borderWidth: 3,
    borderColor: COLORS.surface,
  },
  avatarLoadingOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: RADIUS.full,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  editBadge: {
    position: "absolute",
    right: 2,
    bottom: 2,
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondary,
    borderWidth: 2,
    borderColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  editBadgeText: {
    color: COLORS.textInverse,
    fontSize: 14,
    fontWeight: "bold",
  },
  changePhotoBtn: {
    marginTop: SPACING.sm,
    paddingVertical: 4,
    paddingHorizontal: SPACING.sm,
  },
  changePhotoText: {
    color: COLORS.secondary,
    fontSize: 13,
    fontWeight: "600",
  },
  statusBadge: {
    marginTop: SPACING.xs ?? 6,
  },
  identityBlock: {
    alignItems: "center",
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  emailTitle: {
    fontSize: 22,
    textAlign: "center",
    marginBottom: 4,
  },
  infoSection: {
    marginVertical: SPACING.md,
  },
  infoRow: {
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  infoRowLast: {
    paddingVertical: SPACING.sm,
  },
  editProfileBtn: {
    marginTop: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  editProfileBtnText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: "600",
  },
  formSection: {
    marginVertical: SPACING.md,
    gap: SPACING.sm,
  },
  fieldGroup: {
    marginBottom: 4,
  },
  inputSpacing: {
    marginTop: 6,
  },
  editActionsRow: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: 4,
  },
  flexOne: {
    flex: 1,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.md,
  },
  secondaryBtnText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: "600",
  },
  logoutButton: {
    marginTop: SPACING.xs ?? 4,
    borderRadius: RADIUS.full,
  },
  btnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
});

export const stylesP = StyleSheet.create({
  centeredState: {
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingBottom: SPACING.lg,
  },
  coverWrapper: {
    position: "relative",
    width: "100%",
    height: 175,
    backgroundColor: COLORS.primary,
  },
  coverPressable: {
    width: "100%",
    height: "100%",
  },
  coverImage: {
    width: "100%",
    height: "100%",
  },
  coverScrim: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(52, 93, 167, 0.25)",
  },
  coverLoadingOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(19, 41, 75, 0.55)",
    justifyContent: "center",
    alignItems: "center",
  },
  coverActionBtn: {
    position: "absolute",
    right: SPACING.md,
    bottom: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.secondary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  coverActionText: {
    fontFamily: FONTS.semiBold,
    color: COLORS.primary,
    fontSize: 12,
  },
  tiktokBody: {
    paddingHorizontal: SPACING.md,
  },
  avatarHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: -48,
    marginBottom: SPACING.sm,
  },
  avatarWrapper: {
    position: "relative",
    width: 96,
    height: 96,
    borderRadius: RADIUS.full,
  },
  avatarPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  avatarImage: {
    width: 96,
    height: 96,
    borderRadius: RADIUS.full,
    borderWidth: 3,
    borderColor: COLORS.surface,
  },
  avatarLoadingOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: RADIUS.full,
    backgroundColor: "rgba(19, 41, 75, 0.55)",
    justifyContent: "center",
    alignItems: "center",
  },
  plusBadge: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondary,
    borderWidth: 2,
    borderColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  plusBadgeText: {
    fontFamily: FONTS.bold,
    color: COLORS.textInverse,
    fontSize: 16,
    lineHeight: 18,
  },
  statusBadge: {
    marginBottom: 6,
  },
  nameSection: {
    marginBottom: SPACING.md,
  },
  displayName: {
    fontSize: 22,
    color: COLORS.primary,
  },
  handleText: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    color: COLORS.secondary,
    marginTop: 2,
  },
  tiktokActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  tiktokEditBtn: {
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.secondary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.md,
  },
  tiktokEditBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.primary,
  },
  oceanPrimaryBtn: {
    height: 50,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.md,
  },
  oceanPrimaryBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.textInverse,
  },
  cardBox: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderColor: COLORS.border,
  },
  infoRow: {
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  infoRowLast: {
    paddingVertical: SPACING.sm,
  },
  fieldGroup: {
    marginTop: SPACING.sm,
  },
  inputSpacing: {
    marginTop: 6,
  },
  editActionsRow: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  compactBtn: {
    height: 44,
  },
  flexOne: {
    flex: 1,
  },
  favoritesSection: {
    marginBottom: SPACING.md,
  },
  favoritesHeader: {
    marginBottom: 6,
  },
  favoritesCountBadge: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.primary,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  favoritesScroll: {
    paddingTop: 4,
    paddingBottom: 4,
    gap: SPACING.sm,
  },
  favoriteCard: {
    width: 210,
    marginBottom: 0,
    overflow: "hidden",
    borderColor: COLORS.border,
  },
  favoriteImage: {
    width: "100%",
    height: 120,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
  },
  favoriteBody: {
    padding: SPACING.sm,
  },
  favoriteSub: {
    fontSize: 12,
    marginTop: 2,
    color: COLORS.secondary,
  },
  favoritesEmptyCard: {
    padding: SPACING.md,
    alignItems: "center",
    marginBottom: 0,
    backgroundColor: COLORS.background,
    borderColor: COLORS.border,
  },
  emptySubtext: {
    textAlign: "center",
    marginTop: 4,
  },
  logoutButton: {
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondary,
  },
  btnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  fullscreenBackdrop: {
    flex: 1,
    backgroundColor: "rgba(19, 41, 75, 0.96)",
    justifyContent: "center",
    alignItems: "center",
  },
  fullscreenCloseBtn: {
    position: "absolute",
    top: 48,
    right: SPACING.md,
    zIndex: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.secondary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  fullscreenCloseText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.primary,
  },
  fullscreenImageArea: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: SPACING.sm,
  },
  fullscreenImage: {
    width: "100%",
    height: "75%",
  },
});

export const stylesE = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: SPACING.sm,
  },
  searchSection: {
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    height: 46,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.accent,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    gap: 8,
  },
  searchIcon: {
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    height: "100%",
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  clearSearchBtn: {
    width: 26,
    height: 26,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  clearSearchText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.primary,
  },
  ytChipsBar: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.accent,
    paddingBottom: SPACING.sm,
    marginBottom: SPACING.xs ?? 6,
    gap: 6,
  },
  quickChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: SPACING.md,
    gap: 8,
  },
  ytChip: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  ytChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  ytChipText: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    color: COLORS.primary,
  },
  ytChipTextActive: {
    color: COLORS.textInverse,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
  },
  resultsText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  clearLinkText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.secondary,
  },
  listContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: 6,
    paddingBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  innCardWrapper: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.accent,
    padding: SPACING.sm,
  },
  centeredBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyBox: {
    marginTop: SPACING.lg,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.accent,
    alignItems: "center",
  },
  emptyTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.primary,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.85,
  },
});

export const AdminStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Values.Padding,
    paddingTop: Values.DoublePadding,
  },
  headerTitle: {
    fontSize: Values.TitleSize,
    fontWeight: "bold",
    color: Colors.primary,
    marginBottom: Values.HalfMargin,
  },
  subtitle: {
    color: Colors.textSecondary,
    marginBottom: Values.Margin,
  },
  subpanelRow: {
    flexDirection: "row",
    gap: Values.HalfMargin,
    marginBottom: Values.Margin,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Values.HalfMargin,
    marginBottom: Values.Margin,
  },
  card: {
    backgroundColor: Colors.backgroundElement,
    borderRadius: Values.Radius,
    padding: Values.Padding,
    marginBottom: Values.Margin,
    borderWidth: Values.borderWith,
    borderColor: Colors.backgroundSelected,
  },
  cardSelected: {
    backgroundColor: Colors.backgroundSelected,
    borderRadius: Values.Radius,
    padding: Values.Padding,
    marginBottom: Values.Margin,
    borderWidth: Values.borderWith,
    borderColor: Colors.primary,
  },
  cardTitle: {
    fontWeight: "bold",
    color: Colors.text,
    marginBottom: Values.HalfMargin,
  },
  cardMeta: {
    color: Colors.textSecondary,
    marginBottom: Values.HalfMargin,
  },
  badgeRow: {
    flexDirection: "row",
    gap: Values.HalfMargin,
    marginTop: Values.HalfMargin,
    marginBottom: Values.HalfMargin,
  },
  badge: {
    backgroundColor: Colors.neutral,
    color: Colors.text,
    fontWeight: "bold",
    paddingHorizontal: Values.HalfPadding,
    paddingVertical: Values.HalfPadding,
    borderRadius: Values.Radius,
  },
  badgeBlocked: {
    backgroundColor: Colors.tertiary,
    color: Colors.text,
    fontWeight: "bold",
    paddingHorizontal: Values.HalfPadding,
    paddingVertical: Values.HalfPadding,
    borderRadius: Values.Radius,
  },
  actionRow: {
    flexDirection: "row",
    gap: Values.HalfMargin,
    marginTop: Values.HalfMargin,
  },
  primaryAction: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Values.Padding,
    paddingVertical: Values.HalfPadding,
    borderRadius: Values.Radius,
  },
  secondaryAction: {
    backgroundColor: Colors.secondary,
    paddingHorizontal: Values.Padding,
    paddingVertical: Values.HalfPadding,
    borderRadius: Values.Radius,
  },
  dangerAction: {
    backgroundColor: Colors.tertiary,
    paddingHorizontal: Values.Padding,
    paddingVertical: Values.HalfPadding,
    borderRadius: Values.Radius,
  },
  actionText: {
    color: Colors.neutral,
    fontWeight: "bold",
  },
  actionTextDark: {
    color: Colors.text,
    fontWeight: "bold",
  },
  scrollContent: {
    paddingBottom: Values.DoublePadding * 5,
  },
});