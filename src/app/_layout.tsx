import { Link, Stack, ThemeProvider } from "expo-router";
import { Pressable } from "react-native";

import { PlusIcon } from "@/components/plus-icon";
import { useNavigationTheme, useTheme } from "@/lib/theme";

export default function RootLayout() {
  const t = useTheme();
  const navigationTheme = useNavigationTheme();

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: t.header },
          headerTintColor: t.primary,
          headerTitleStyle: { color: t.text, fontWeight: "800" },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: t.background },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: "Barcode Carousel",
            headerRight: () => (
              <Link href="/scan" asChild>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Scan a new barcode"
                  hitSlop={12}
                  style={{ paddingHorizontal: 4 }}
                >
                  <PlusIcon size={26} color={t.primary} />
                </Pressable>
              </Link>
            ),
          }}
        />
        <Stack.Screen
          name="scan"
          options={{ title: "Scan barcode", presentation: "modal" }}
        />
        <Stack.Screen name="privacy" options={{ title: "Privacy policy" }} />
      </Stack>
    </ThemeProvider>
  );
}
