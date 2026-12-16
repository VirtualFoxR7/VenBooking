import { Platform, StatusBar, StyleSheet } from "react-native";
import { Colors } from "./colors";
import { FONTS, LAYOUT, RADIUS, SPACING } from "./theme";

// Bases generales y contenedores compartidos
export const GlobalStyles = StyleSheet.create({
  Accent: {
    color: Colors.secondary,
    fontWeight: "bold",
  },
});

export const Styletx = StyleSheet.create({
  global: {
    flex: 1,
    backgroundColor: Colors.background,
    color: Colors.text,
    marginTop: LAYOUT.topOffset,
  },
});

export const globalStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  screenContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentPadding: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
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
    fontSize: LAYOUT.headingLg,
    color: Colors.primary,
    letterSpacing: -0.5,
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.headingSm,
    color: Colors.primary,
    marginBottom: SPACING.sm,
  },
  cardTitle: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.bodyLg,
    color: Colors.primary,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: LAYOUT.bodySm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  priceText: {
    fontFamily: FONTS.extraBold,
    fontSize: LAYOUT.headingSm,
    color: Colors.secondary,
  },
  priceUnit: {
    fontFamily: FONTS.regular,
    fontSize: LAYOUT.micro,
    color: Colors.textSecondary,
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.backgroundElement,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: LAYOUT.borderWidthThin,
    borderColor: Colors.border,
    marginRight: SPACING.sm,
  },
  chipActive: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  chipText: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.caption,
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.onSecondary,
  },

  posadaCard: {
    backgroundColor: Colors.backgroundElement,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.lg,
    borderWidth: LAYOUT.borderWidthThin,
    borderColor: Colors.border,
    shadowColor: Colors.primaryContainer,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: SPACING.md,
    elevation: 4,
  },
  posadaCardImage: {
    width: "100%",
    height: 210,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
  },
  posadaCardBody: {
    padding: SPACING.lg,
  },

  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.backgroundElement,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.lg,
    height: 52,
    borderWidth: LAYOUT.borderWidthThin,
    borderColor: Colors.border,
    shadowColor: Colors.primaryContainer,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: SPACING.sm,
    elevation: 3,
  },
  inputField: {
    fontFamily: FONTS.regular,
    backgroundColor: Colors.backgroundElement,
    borderWidth: LAYOUT.borderWidthThin,
    borderColor: Colors.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    height: 52,
    fontSize: LAYOUT.bodyMd,
    color: Colors.text,
  },

  btnPrimary: {
    backgroundColor: Colors.secondary,
    borderRadius: RADIUS.md,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.xxl,
    shadowColor: Colors.primaryContainer,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: SPACING.sm,
    elevation: 4,
  },
  btnPrimaryText: {
    fontFamily: FONTS.bold,
    color: Colors.onSecondary,
    fontSize: LAYOUT.bodyMd,
  },

  badge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  badgeSuccess: {
    backgroundColor: Colors.secondaryContainer,
  },
  badgeSuccessText: {
    fontFamily: FONTS.bold,
    color: Colors.secondary,
    fontSize: LAYOUT.micro,
  },
});

// Catálogo, exploración, detalles e interacciones

export const stylesE = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: SPACING.sm,
  },
  searchSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    height: 46,
    backgroundColor: Colors.backgroundElement,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  searchIcon: {
    fontSize: LAYOUT.bodyLg,
  },
  searchInput: {
    flex: 1,
    height: "100%",
    fontFamily: FONTS.regular,
    fontSize: LAYOUT.bodySm,
    color: Colors.text,
  },
  clearSearchBtn: {
    width: 26,
    height: 26,
    borderRadius: RADIUS.full,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  clearSearchText: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.micro,
    color: Colors.primary,
  },
  ytChipsBar: {
    borderBottomWidth: LAYOUT.borderWidthThin,
    borderBottomColor: Colors.border,
    paddingBottom: SPACING.sm,
    marginBottom: 6,
    gap: 6,
  },
  quickChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  ytChip: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    backgroundColor: Colors.backgroundElement,
    borderWidth: LAYOUT.borderWidthThin,
    borderColor: Colors.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  ytChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  ytChipText: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.caption,
    color: Colors.primary,
  },
  ytChipTextActive: {
    color: Colors.onPrimary,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xs,
  },
  resultsText: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.micro,
    color: Colors.text,
  },
  clearLinkText: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.micro,
    color: Colors.secondary,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: 6,
    paddingBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  innCardWrapper: {
    backgroundColor: Colors.backgroundElement,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: SPACING.sm,
  },
  centeredBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyBox: {
    marginTop: SPACING.lg,
    padding: SPACING.xxl,
    borderRadius: RADIUS.lg,
    backgroundColor: Colors.backgroundElement,
    borderWidth: LAYOUT.borderWidthThin,
    borderColor: Colors.border,
    alignItems: "center",
  },
  emptyTitle: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.bodyMd,
    color: Colors.primary,
    marginBottom: SPACING.xs,
  },
  emptySubtitle: {
    fontFamily: FONTS.regular,
    fontSize: LAYOUT.caption,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.85,
  },
});

export const InventoryStyles = StyleSheet.create({
  feedbackContainer: {
    padding: SPACING.lg,
    alignItems: "center",
  },
  fullContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.backgroundElement,
    flexGrow: 100,
    margin: SPACING.xs,
    padding: SPACING.sm,
    borderRadius: RADIUS.lg,
    overflow: "hidden",
    minHeight: 104,
    maxWidth: "100%",
  },
  fullContainerPressed: {
    backgroundColor: Colors.backgroundSelected,
    transform: [{ scale: 1 }],
  },
  fullImage: {
    width: 88,
    height: 88,
    position: "relative",
    margin: 0,
    padding: 0,
    borderRadius: RADIUS.md,
  },
  fullMainTextView: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    marginLeft: SPACING.sm,
    padding: 0,
    gap: 2,
  },
  fullTitleText: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: "bold",
    color: Colors.primary,
    flexShrink: 1,
    maxWidth: "100%",
  },
  fullInfoView: {
    minWidth: 0,
    maxWidth: "100%",
    flexGrow: 0,
    flexShrink: 1,
    paddingLeft: 0,
    gap: 2,
  },
  fullDescriptionText: {
    display: "flex",
    flexShrink: 1,
    lineHeight: 17,
  },

  minimalContainer: {
    flexDirection: "column",
    backgroundColor: Colors.backgroundElement,
    flexGrow: 0,
    margin: SPACING.xs,
    padding: SPACING.xs,
    borderRadius: RADIUS.sm,
    overflow: "hidden",
    maxHeight: 205,
    maxWidth: 205,
  },
  minimalContainerPressed: {
    backgroundColor: Colors.backgroundSelected,
    transform: [{ scale: LAYOUT.scalePressed }],
  },
  minimalImage: {
    width: 188,
    height: 92,
    position: "relative",
    margin: 0,
    padding: 0,
    borderRadius: RADIUS.xs,
  },
  minimalMainTextView: {
    marginLeft: 0,
    maxWidth: 196,
    maxHeight: 105,
    paddingTop: SPACING.xs,
    paddingHorizontal: 2,
    paddingBottom: 2,
    flexShrink: 1,
    gap: 2,
  },
  minimalTitleText: {
    fontSize: LAYOUT.headingSm,
    fontWeight: "bold",
    color: Colors.primary,
  },
  minimalInfoView: {
    flexGrow: 0,
    paddingLeft: 0,
    paddingTop: 2,
  },
  minimalDescriptionText: {
    display: "none",
  },
});

export const DetailsStyles = StyleSheet.create({
  General: {
    flex: 1,
    marginTop: LAYOUT.topOffset,
    backgroundColor: Colors.background,
  },

  Image: {
    height: 200,
    margin: SPACING.xl,
    borderRadius: RADIUS.sm,
  },

  Title: {
    fontSize: LAYOUT.titleSize,
    fontWeight: "bold",
    color: Colors.primary,

    marginRight: SPACING.xl,
  },
    detailHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: SPACING.sm,
    },
    favoriteIcon: {
      fontSize: LAYOUT.headingLg,
    },
    detailMeta: {
      fontFamily: FONTS.regular,
      fontSize: LAYOUT.bodySm,
      color: Colors.text,
    },
    blockActionSpacing: {
      marginTop: SPACING.md,
  },
    backButton: {
      alignSelf: "flex-start",
      backgroundColor: Colors.secondary,
      borderRadius: RADIUS.md,
      paddingVertical: SPACING.xs,
      paddingHorizontal: SPACING.sm,
      marginBottom: SPACING.xs,
    },
    backButtonText: {
      fontFamily: FONTS.bold,
      fontSize: LAYOUT.bodySm,
      color: Colors.onPrimary,
    },
});

export const PressableStyles = StyleSheet.create({
  notPressed: {
    maxWidth: 220,
    width: 220,
    backgroundColor: Colors.backgroundElement,
    margin: SPACING.md,
    borderRadius: RADIUS.sm,
  },
  pressed: {
    backgroundColor: Colors.backgroundSelected,
    transform: [{ scale: LAYOUT.scalePressed }],
  },

  filterChipsWrapper: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  filterChipsLoading: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    alignItems: "flex-start",
  },
  FilterChipsS: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
    borderWidth: LAYOUT.borderWidthThin,
    marginHorizontal: SPACING.xs,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.full,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  FilterChipsUnS: {
    backgroundColor: Colors.backgroundElement,
    borderColor: Colors.border,
    borderWidth: LAYOUT.borderWidthThin,
    marginHorizontal: SPACING.xs,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.full,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  FilterChipsPressed: {
    backgroundColor: Colors.backgroundSelected,
    borderColor: Colors.secondary,
  },
  filterChipTextS: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.caption,
    color: Colors.onPrimary,
  },
  filterChipTextUnS: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.caption,
    color: Colors.primary,
  },
});

export const FilterDrawerStyles = StyleSheet.create({
  searchBarRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  searchBoxFlex: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    height: 46,
    backgroundColor: Colors.backgroundElement,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    gap: SPACING.xs,
  },
  triggerBtn: {
    height: 46,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    backgroundColor: Colors.backgroundElement,
    borderWidth: 1.5,
    borderColor: Colors.secondary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  triggerBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  triggerBtnPressed: {
    opacity: 0.85,
  },
  triggerLabel: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.caption,
    color: Colors.primary,
  },
  triggerLabelActive: {
    color: Colors.onPrimary,
  },
  countBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: RADIUS.full,
    backgroundColor: Colors.secondary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  countBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: Colors.onSecondary,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(28, 22, 20, 0.55)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: Colors.background,
    borderRadius: RADIUS.xl,
    marginHorizontal: SPACING.sm,
    marginBottom: SPACING.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.lg,
    maxHeight: "75%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: SPACING.sm,
    borderBottomWidth: LAYOUT.borderWidthThin,
    borderBottomColor: Colors.border,
    marginBottom: SPACING.md,
  },
  modalTitle: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.headingSm,
    color: Colors.primary,
  },
  closeText: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.bodySm,
    color: Colors.secondary,
  },
  sectionBlock: {
    marginBottom: SPACING.md,
  },
  sectionLabel: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.caption,
    color: Colors.primary,
    marginBottom: SPACING.xs,
  },
  categoryRow: {
    flexDirection: "row",
    gap: SPACING.sm,
  },
  categoryPill: {
    flex: 1,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: Colors.backgroundElement,
    borderWidth: LAYOUT.borderWidthThin,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryPillActive: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  categoryPillText: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.caption,
    color: Colors.primary,
  },
  categoryPillTextActive: {
    color: Colors.onSecondary,
  },
  footerRow: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  resetBtn: {
    flex: 1,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: Colors.backgroundElement,
    borderWidth: LAYOUT.borderWidthThin,
    borderColor: Colors.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  resetBtnText: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.bodySm,
    color: Colors.primary,
  },
  applyBtn: {
    flex: 1,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  applyBtnText: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.bodySm,
    color: Colors.onPrimary,
  },
});

// Perfil y edición de cuenta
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
    backgroundColor: Colors.primary,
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
    backgroundColor: Colors.surfaceLow,
    opacity: 0.35,
  },
  coverLoadingOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: Colors.surfaceHigh,
    justifyContent: "center",
    alignItems: "center",
  },
  coverActionBtn: {
    position: "absolute",
    right: SPACING.lg,
    bottom: SPACING.sm,
    backgroundColor: Colors.backgroundElement,
    borderWidth: LAYOUT.borderWidthThin,
    borderColor: Colors.secondary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  coverActionText: {
    fontFamily: FONTS.semiBold,
    color: Colors.primary,
    fontSize: LAYOUT.micro,
  },
  tiktokBody: {
    paddingHorizontal: SPACING.lg,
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
    transform: [{ scale: LAYOUT.scalePressed }],
  },
  avatarImage: {
    width: 96,
    height: 96,
    borderRadius: RADIUS.full,
    borderWidth: LAYOUT.borderWidthThick,
    borderColor: Colors.backgroundElement,
  },
  avatarLoadingOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: RADIUS.full,
    backgroundColor: Colors.surfaceHigh,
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
    backgroundColor: Colors.secondary,
    borderWidth: LAYOUT.borderWidth,
    borderColor: Colors.backgroundElement,
    justifyContent: "center",
    alignItems: "center",
  },
  plusBadgeText: {
    fontFamily: FONTS.bold,
    color: Colors.onSecondary,
    fontSize: LAYOUT.bodyLg,
    lineHeight: 18,
  },
  statusBadge: {
    marginBottom: 6,
  },
  nameSection: {
    marginBottom: SPACING.lg,
  },
  displayName: {
    fontSize: LAYOUT.headingMd,
    color: Colors.primary,
  },
  handleText: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.caption,
    color: Colors.secondary,
    marginTop: 2,
  },
  tiktokActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  tiktokEditBtn: {
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: Colors.backgroundElement,
    borderWidth: LAYOUT.borderWidthThin,
    borderColor: Colors.secondary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
  },
  tiktokEditBtnText: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.bodySm,
    color: Colors.primary,
  },
  oceanPrimaryBtn: {
    height: 50,
    borderRadius: RADIUS.md,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
  },
  oceanPrimaryBtnText: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.bodyMd,
    color: Colors.onPrimary,
  },
  cardBox: {
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderColor: Colors.border,
  },
  infoRow: {
    paddingVertical: SPACING.sm,
    borderBottomWidth: LAYOUT.borderWidthThin,
    borderBottomColor: Colors.border,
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
    marginTop: SPACING.lg,
  },
  compactBtn: {
    height: 44,
  },
  flexOne: {
    flex: 1,
  },
  favoritesSection: {
    marginBottom: SPACING.lg,
  },
  favoritesHeader: {
    marginBottom: 6,
  },
  favoritesCountBadge: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.micro,
    color: Colors.primary,
    backgroundColor: Colors.background,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  favoritesScroll: {
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xs,
    gap: SPACING.sm,
  },
  favoriteCard: {
    width: 210,
    marginBottom: 0,
    overflow: "hidden",
    borderColor: Colors.border,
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
    fontSize: LAYOUT.micro,
    marginTop: 2,
    color: Colors.secondary,
  },
  favoritesEmptyCard: {
    padding: SPACING.lg,
    alignItems: "center",
    marginBottom: 0,
    backgroundColor: Colors.background,
    borderColor: Colors.border,
  },
  emptySubtext: {
    textAlign: "center",
    marginTop: SPACING.xs,
  },
  logoutButton: {
    borderRadius: RADIUS.full,
    backgroundColor: Colors.secondary,
  },
  btnPressed: {
    opacity: 0.9,
    transform: [{ scale: LAYOUT.scalePressedSoft }],
  },
  fullscreenBackdrop: {
    flex: 1,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  fullscreenCloseBtn: {
    position: "absolute",
    top: 48,
    right: SPACING.lg,
    zIndex: 10,
    backgroundColor: Colors.backgroundElement,
    borderWidth: LAYOUT.borderWidthThin,
    borderColor: Colors.secondary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  fullscreenCloseText: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.bodySm,
    color: Colors.primary,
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

export const ProfileStyle = StyleSheet.create({
  global: {
    paddingLeft: SPACING.md,
    paddingRight: SPACING.md,
  },

  GeneralText: {
    color: Colors.primary,
  },

  Name: {
    fontWeight: "black",
    fontSize: LAYOUT.titleSize,
    color: Colors.primary,
  },

  image: {
    width: 100,
    height: 100,
    position: "relative",
    margin: SPACING.hairline,
    borderRadius: RADIUS.pill,
  },

  userInfo: {
    backgroundColor: Colors.backgroundElement,

    borderTopWidth: LAYOUT.borderWidth,
    borderRightWidth: LAYOUT.borderWidth,
    borderLeftWidth: LAYOUT.borderWidth,

    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,

    borderColor: Colors.backgroundSelected,

    paddingBottom: 1000,
    paddingLeft: SPACING.md,
  },

  pressable: {
    color: Colors.tertiary,
    backgroundColor: Colors.secondary,

    height: 25,
    width: 100,
    borderRadius: RADIUS.pill,

    alignItems: "center",
    alignSelf: "center",
    marginLeft: 140,
  },
});

// Paneles de posadero y administración
export const OwnerDashboardStyles = StyleSheet.create({
  screenBg: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: SPACING.scrollBottom,
    gap: SPACING.sm,
  },
  heroBanner: {
    backgroundColor: Colors.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.xs,
    borderWidth: 1.5,
    borderColor: Colors.tertiaryContainer,
  },
  heroBadge: {
    alignSelf: "flex-start",
    backgroundColor: Colors.secondary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    marginBottom: 6,
  },
  heroBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.onSecondary,
  },
  heroBannerTitle: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.headingMd,
    color: Colors.onPrimary,
    marginBottom: 6,
  },
  heroBannerSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: LAYOUT.caption,
    color: Colors.neutral,
  },
  ytChipsBar: {
    borderBottomWidth: LAYOUT.borderWidthThin,
    borderBottomColor: Colors.border,
    paddingBottom: SPACING.sm,
    marginBottom: SPACING.xs,
    gap: 6,
  },
  quickChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
  },
  ytChip: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    backgroundColor: Colors.backgroundElement,
    borderWidth: LAYOUT.borderWidthThin,
    borderColor: Colors.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  ytChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  ytChipText: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.caption,
    color: Colors.primary,
  },
  ytChipTextActive: {
    color: Colors.onPrimary,
  },
  sectionHeading: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.bodyLg,
    color: Colors.primary,
    marginTop: SPACING.xs,
    marginBottom: 2,
  },
  horizontalListContent: {
    paddingVertical: SPACING.xs,
    gap: SPACING.sm,
  },
  horizontalCardWrapper: {
    backgroundColor: Colors.backgroundElement,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: SPACING.sm,
  },
  centeredBox: {
    paddingVertical: SPACING.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyBox: {
    marginTop: SPACING.xs,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    backgroundColor: Colors.backgroundElement,
    borderWidth: LAYOUT.borderWidthThin,
    borderColor: Colors.border,
    alignItems: "center",
  },
  emptyTitle: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.bodyMd,
    color: Colors.primary,
    marginBottom: SPACING.xs,
  },
  emptySubtitle: {
    fontFamily: FONTS.regular,
    fontSize: LAYOUT.caption,
    color: Colors.textSecondary,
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
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
  },
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.headingLg,
    color: Colors.primary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: LAYOUT.bodySm,
    color: Colors.textSecondary,
    marginBottom: SPACING.md,
  },
  subpanelRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  tabButton: {
    backgroundColor: Colors.backgroundElement,
    borderColor: Colors.border,
    borderWidth: LAYOUT.borderWidthThin,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    alignItems: "center",
    justifyContent: "center",
  },
  tabButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    borderWidth: LAYOUT.borderWidthThin,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    alignItems: "center",
    justifyContent: "center",
  },
  tabText: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.caption,
    color: Colors.primary,
  },
  tabTextActive: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.caption,
    color: Colors.onPrimary,
  },
  secondaryAction: {
    backgroundColor: Colors.backgroundElement,
    borderColor: Colors.secondary,
    borderWidth: LAYOUT.borderWidthThin,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryActionActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    borderWidth: LAYOUT.borderWidthThin,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  actionTextDark: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.caption,
    color: Colors.primary,
  },
  actionTextLight: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.caption,
    color: Colors.onPrimary,
  },
  cardMeta: {
    fontFamily: FONTS.regular,
    fontSize: LAYOUT.caption,
    color: Colors.textSecondary,
    marginBottom: SPACING.sm,
  },
  scrollContent: {
    paddingBottom: SPACING.xxl,
    gap: SPACING.md,
  },

  card: {
    backgroundColor: Colors.backgroundElement,
    borderColor: Colors.border,
    borderWidth: LAYOUT.borderWidthThin,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    gap: SPACING.xs,
  },
  cardTitle: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.bodySm,
    color: Colors.primary,
  },

    actionRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: SPACING.sm,
      marginTop: SPACING.xs,
    },
    primaryAction: {
      backgroundColor: Colors.primary,
      borderColor: Colors.primary,
      borderWidth: LAYOUT.borderWidthThin,
      borderRadius: RADIUS.md,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      alignItems: "center",
      justifyContent: "center",
    },
    dangerAction: {
      backgroundColor: Colors.backgroundElement,
      borderColor: Colors.error,
      borderWidth: LAYOUT.borderWidthThin,
      borderRadius: RADIUS.md,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      alignItems: "center",
      justifyContent: "center",
    },
    actionText: {
      fontFamily: FONTS.bold,
      fontSize: LAYOUT.caption,
      color: Colors.onPrimary,
  },

    cardSelected: {
      backgroundColor: Colors.backgroundElement,
      borderColor: Colors.secondary,
      borderWidth: 1.5,
      borderRadius: RADIUS.lg,
      padding: SPACING.md,
      marginBottom: SPACING.md,
      gap: SPACING.xs,
    },
    badgeRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: SPACING.xs,
      marginTop: SPACING.xs,
    },
    badge: {
      fontFamily: FONTS.bold,
      fontSize: LAYOUT.caption,
      color: Colors.primary,
      backgroundColor: Colors.backgroundSelected,
      borderColor: Colors.border,
      borderWidth: LAYOUT.borderWidthThin,
      borderRadius: RADIUS.full,
      paddingHorizontal: SPACING.sm,
      paddingVertical: 2,
      overflow: "hidden",
    },
    badgeBlocked: {
      fontFamily: FONTS.bold,
      fontSize: LAYOUT.caption,
      color: Colors.error,
      backgroundColor: Colors.background,
      borderColor: Colors.error,
      borderWidth: LAYOUT.borderWidthThin,
      borderRadius: RADIUS.full,
      paddingHorizontal: SPACING.sm,
      paddingVertical: 2,
      overflow: "hidden",
  },
    loadingScreen: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: Colors.background,
    },
    reservationCard: {
      backgroundColor: Colors.backgroundElement,
      borderColor: Colors.border,
      borderWidth: LAYOUT.borderWidthThin,
      borderRadius: RADIUS.md,
      padding: SPACING.md,
      marginBottom: SPACING.sm,
      gap: SPACING.xs / 2,
    },
    reservationTitle: {
      fontFamily: FONTS.bold,
      fontSize: LAYOUT.bodySm,
      color: Colors.primary,
      marginBottom: SPACING.xs / 2,
    },
    reservationMeta: {
      fontFamily: FONTS.regular,
      fontSize: LAYOUT.caption,
      color: Colors.text,
    },
    reservationActionsRow: {
      flexDirection: "row",
      gap: SPACING.sm,
      marginTop: SPACING.sm,
    },
    approveButton: {
      flex: 1,
      backgroundColor: Colors.primary,
      borderRadius: RADIUS.md,
      paddingVertical: SPACING.sm,
      alignItems: "center",
      justifyContent: "center",
    },
    rejectButton: {
      flex: 1,
      backgroundColor: Colors.error,
      borderRadius: RADIUS.md,
      paddingVertical: SPACING.sm,
      alignItems: "center",
      justifyContent: "center",
  },
    calendarSection: {
      backgroundColor: Colors.backgroundElement,
      borderColor: Colors.border,
      borderWidth: LAYOUT.borderWidthThin,
      borderRadius: RADIUS.md,
      padding: SPACING.sm,
      marginBottom: SPACING.sm,
    },
    calendarHint: {
      fontFamily: FONTS.semiBold,
      fontSize: LAYOUT.caption,
      color: Colors.primary,
      marginBottom: SPACING.xs,
  },
    elementCard: {
      backgroundColor: Colors.backgroundElement,
      borderColor: Colors.border,
      borderWidth: LAYOUT.borderWidthThin,
      borderRadius: RADIUS.md,
      padding: SPACING.sm,
      marginBottom: SPACING.sm,
    },
    elementRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
    },
    elementThumb: {
      width: 64,
      height: 64,
      borderRadius: RADIUS.md,
    },
    elementInfo: {
      flex: 1,
      gap: SPACING.xs / 4,
    },
    sectionGroup: {
      marginBottom: SPACING.md,
    },
    sectionHeading: {
      fontFamily: FONTS.bold,
      fontSize: LAYOUT.headingSm,
      color: Colors.primary,
      marginBottom: SPACING.xs,
    },
});

// Formularios y variantes heredadas

export const FormStyles = StyleSheet.create({
  keyboardAvoid: {
    flex: 1,
  },
    screenWrapper: {
      flex: 1,
      backgroundColor: Colors.backgroundElement,
      justifyContent: "center",
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.xl,
    },
  backgroundImage: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  container: {
      backgroundColor: Colors.background,
      borderColor: Colors.border,
      borderWidth: LAYOUT.borderWidthThin,
      borderRadius: RADIUS.lg,
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.lg,
      gap: SPACING.sm,
    },
  title: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.headingLg,
    color: Colors.primary,
    marginBottom: SPACING.sm,
  },
  fieldLabel: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.bodySm,
    color: Colors.primary,
    marginTop: SPACING.xs,
  },
  input: {
    backgroundColor: Colors.backgroundElement,
    borderColor: Colors.border,
    borderWidth: LAYOUT.borderWidthThin,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontFamily: FONTS.regular,
    fontSize: LAYOUT.bodySm,
    color: Colors.text,
  },
  inputError: {
    borderColor: Colors.error,
  },
  infoText: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.caption,
    color: Colors.textSecondary,
  },
  errorText: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.caption,
    color: Colors.error,
    marginTop: -SPACING.xs / 2,
  },
  feedbackChecking: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.caption,
    color: Colors.textSecondary,
    marginTop: -SPACING.xs / 2,
  },
  feedbackAvailable: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.caption,
    color: Colors.primary,
    marginTop: -SPACING.xs / 2,
  },
  feedbackError: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.caption,
    color: Colors.error,
    marginTop: -SPACING.xs / 2,
  },
  button: {
    backgroundColor: Colors.secondary,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: SPACING.xs,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.bodySm,
    color: Colors.onPrimary,
  },
  recoveryButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SPACING.xs,
  },
  recoveryButtonText: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.caption,
    color: Colors.primary,
  },
  cancelButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SPACING.xs,
    marginTop: SPACING.xs / 2,
  },
  cancelButtonText: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.bodySm,
    color: Colors.error,
  },
  roleRow: {
    flexDirection: "row",
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  roleOption: {
    flex: 1,
    backgroundColor: Colors.backgroundElement,
    borderColor: Colors.border,
    borderWidth: LAYOUT.borderWidthThin,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  roleOptionActive: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    borderWidth: LAYOUT.borderWidthThin,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  roleOptionText: {
    fontFamily: FONTS.semiBold,
    fontSize: LAYOUT.caption,
    color: Colors.primary,
  },
  roleOptionTextActive: {
    fontFamily: FONTS.bold,
    fontSize: LAYOUT.caption,
    color: Colors.onPrimary,
  },
    screenBody: {
      flex: 1,
      width: "100%",
      backgroundColor: Colors.background,
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.md,
    },
    formSlot: {
      flex: 1,
      width: "100%",
    },
});

export const styles = StyleSheet.create({
  boton: {
    backgroundColor: Colors.secondary,
    padding: SPACING.md,
    borderRadius: RADIUS.xs,
    alignItems: "center",
    marginVertical: SPACING.sm,
  },
  texto: {
    color: Colors.onSecondary,
    fontWeight: "bold",
    fontSize: LAYOUT.bodyLg,
  },
});

export const styless = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: SPACING.xl },
  title: {
    fontSize: LAYOUT.headingLg,
    fontWeight: "bold",
    marginBottom: SPACING.xl,
    textAlign: "center",
    color: Colors.text,
  },
  input: {
    borderWidth: LAYOUT.borderWidthThin,
    borderColor: Colors.border,
    padding: SPACING.lg,
    borderRadius: RADIUS.xs,
    marginBottom: SPACING.xs,
    color: Colors.text,
    backgroundColor: Colors.backgroundElement,
  },
  inputError: { borderColor: Colors.error },
  errorText: { color: Colors.error, marginBottom: SPACING.md },
  button: {
    backgroundColor: Colors.secondary,
    padding: SPACING.lg,
    borderRadius: RADIUS.xs,
    alignItems: "center",
    marginTop: SPACING.md,
  },
  buttonDisabled: { backgroundColor: Colors.secondaryContainer },
  buttonText: { color: Colors.onSecondary, fontWeight: "bold" },
  cancelButton: { padding: SPACING.lg, alignItems: "center", marginTop: SPACING.md },
  cancelButtonText: { color: Colors.tertiary, fontWeight: "bold" },
});

export const stylesSheets = StyleSheet.create({
  image: {
    width: 300,
    height: 150,
    alignSelf: "center",
    alignItems: "center",
    position: "relative",
    margin: SPACING.hairline,
    borderRadius: RADIUS.xl,
  },
  MainTextView: {
    marginLeft: SPACING.md,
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
    paddingLeft: SPACING.lg,
    flexShrink: 1,
  },
});

export const stylesl = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: SPACING.xl },
  title: {
    fontSize: LAYOUT.headingLg,
    fontWeight: "bold",
    marginBottom: SPACING.xl,
    textAlign: "center",
    color: Colors.text,
  },
  input: {
    borderWidth: LAYOUT.borderWidthThin,
    borderColor: Colors.border,
    padding: SPACING.lg,
    borderRadius: RADIUS.xs,
    marginBottom: SPACING.xs,
    color: Colors.text,
    backgroundColor: Colors.backgroundElement,
  },
  inputError: { borderColor: Colors.error },
  errorText: { color: Colors.error, marginBottom: SPACING.md },
  button: {
    backgroundColor: Colors.secondary,
    padding: SPACING.lg,
    borderRadius: RADIUS.xs,
    alignItems: "center",
  },
  buttonText: { color: Colors.onSecondary, fontWeight: "bold" },

  recoveryButton: {
    marginTop: SPACING.lg,
    alignItems: "center",
  },
  recoveryButtonText: {
    color: Colors.tertiary,
    fontSize: LAYOUT.bodySm,
    fontWeight: "500",
  },
});