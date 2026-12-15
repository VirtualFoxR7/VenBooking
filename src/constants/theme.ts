/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import "@/global.css";

import { Platform } from "react-native";

export const Colors = {
  light: {
    text: "#2A1611",
    background: "#F1F2E3",
    backgroundElement: "#FFEEDB",
    backgroundSelected: "#E1C299",
    textSecondary: "#46483D",

    primary: "#7B5E57",
    secondary: "#B2D8D0",
    tertiary: "#D2B48C",
    neutral: "#FFFFF0",
  },
  dark: {
    text: "#fffff0",
    background: "#000000",
    backgroundElement: "#212225",
    backgroundSelected: "#2E3135",
    textSecondary: "#B0B4BA",
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const COLORS = {
  // Identidad VenBooking
  primary: '#E05A47',        // Terracota vibrante (CTAs y acentos)
  primaryLight: '#FCEAE7',   // Fondo suave para etiquetas
  secondary: '#1B4332',      // Verde bosque (Precios, confianza)
  accent: '#F4A261',         // Ámbar (Estrellas de rating)

  // Superficies
  background: '#F8F9FA',     // Fondo general
  surface: '#FFFFFF',        // Tarjetas y modales
  surfaceMuted: '#F1F3F5',   // Filtros inactivos

  // Textos
  textPrimary: '#1A1D1E',
  textSecondary: '#687076',
  textMuted: '#9BA1A6',
  textInverse: '#FFFFFF',

  // Estados de Reserva
  success: '#2D6A4F',
  successBg: '#E8F5E9',
  warning: '#9A6700',
  warningBg: '#FFF8E1',
  error: '#D62828',
  errorBg: '#FFEBEE',

  border: '#E6E8EB',
};

export const FONTS = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const SIZES = { width, height };