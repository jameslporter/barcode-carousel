import { DarkTheme, DefaultTheme } from "expo-router";
import { useColorScheme } from "react-native";

/**
 * Carousel-and-unicorns palette. The icon artwork in
 * scripts/generate-icons.py uses the same pinks, lavenders, mint and gold.
 */
export const palette = {
  light: {
    background: "#FFF3FA",
    surface: "#FFFFFF",
    text: "#3B2559",
    muted: "#7A6696",
    primary: "#8E4FD6",
    onPrimary: "#FFFFFF",
    accent: "#FF6FAE",
    lavender: "#B79CFF",
    mint: "#7FE0C8",
    gold: "#F6C14B",
    border: "#EBD7F7",
    danger: "#D2365A",
    header: "#FFD9EC",
    dot: "#E6CFF2",
    sparkle: "#FFFFFF",
  },
  dark: {
    background: "#1C1230",
    surface: "#2B1D45",
    text: "#F7EEFF",
    muted: "#BCA8DA",
    primary: "#C79BFF",
    onPrimary: "#1C1230",
    accent: "#FF8DC0",
    lavender: "#9E83F0",
    mint: "#6CCFB8",
    gold: "#F6C14B",
    border: "#45336A",
    danger: "#FF7A93",
    header: "#2B1D45",
    dot: "#4E3B73",
    sparkle: "#F6C14B",
  },
};

export type Theme = typeof palette.light;

export function useTheme(): Theme {
  return useColorScheme() === "dark" ? palette.dark : palette.light;
}

/** Colours for the navigation header and screen backgrounds. */
export function useNavigationTheme() {
  const scheme = useColorScheme();
  const base = scheme === "dark" ? DarkTheme : DefaultTheme;
  const t = scheme === "dark" ? palette.dark : palette.light;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: t.primary,
      background: t.background,
      card: t.header,
      text: t.text,
      border: t.border,
      notification: t.accent,
    },
  };
}
