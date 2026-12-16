import { Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export const FONTS = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semiBold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
  extraBold: "PlusJakartaSans_800ExtraBold",
} as const;

export const SPACING = {
  hairline: 2.5,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  scrollBottom: 100,
} as const;

export const RADIUS = {
  xs: 8,
  sm: 10,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 100,
  full: 9999,
} as const;

export const LAYOUT = {
  titleSize: 30,
  headingLg: 28,
  headingMd: 22,
  headingSm: 18,
  bodyLg: 16,
  bodyMd: 15,
  bodySm: 14,
  caption: 13,
  micro: 12,
  borderWidthThin: 1,
  borderWidth: 2,
  borderWidthThick: 3,
  topOffset: 35,
  scalePressed: 0.98,
  scalePressedSoft: 0.99,
} as const;

export const SIZES = { width, height } as const;