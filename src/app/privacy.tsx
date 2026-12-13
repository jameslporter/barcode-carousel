import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { type Theme, useTheme } from "@/lib/theme";

const EFFECTIVE_DATE = "December 11, 2026";

const SECTIONS: { heading: string; body: string[] }[] = [
  {
    heading: "The short version",
    body: [
      "Barcode Carousel does not collect, store, sell or share any personal data. There are no accounts, no ads, no analytics and no tracking.",
    ],
  },
  {
    heading: "Your barcodes stay on your device",
    body: [
      "The barcodes you scan and the names you give them are saved only in the app's storage on your own device. We never receive them, and they are not sent to any server.",
      "Deleting a barcode in the app, or uninstalling the app, removes it from your device.",
      "On Android, your device's own backup feature (Google's Android backup, if you have turned it on) may include the app's storage in your personal device backup. That backup is controlled by you and Google, not by us, and we cannot see it.",
    ],
  },
  {
    heading: "Camera",
    body: [
      "The app asks for camera access only so it can scan barcodes. The camera is used only while the scan screen is open. No photos or video are saved or sent anywhere.",
    ],
  },
  {
    heading: "App updates",
    body: [
      "The app checks Expo's update service to download fixes and improvements to the app. These requests carry no personal data from the app, and nothing you have saved is included.",
    ],
  },
  {
    heading: "Children",
    body: [
      "Barcode Carousel is not directed at children and collects no data from anyone, including children.",
    ],
  },
  {
    heading: "Changes to this policy",
    body: [
      "If this policy ever changes, the new version will be posted on this page with a new effective date.",
    ],
  },
  {
    heading: "Contact",
    body: [
      "Questions about this policy can be sent to jameslporter@gmail.com.",
    ],
  },
];

export default function PrivacyPolicy() {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.title} accessibilityRole="header">
          Barcode Carousel privacy policy
        </Text>
        <Text style={styles.meta}>Effective {EFFECTIVE_DATE}</Text>
        {SECTIONS.map((section) => (
          <View key={section.heading} style={styles.section}>
            <Text style={styles.heading} accessibilityRole="header">
              {section.heading}
            </Text>
            {section.body.map((paragraph) => (
              <Text key={paragraph} style={styles.paragraph}>
                {paragraph}
              </Text>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    container: {
      padding: 24,
      alignItems: "center",
    },
    inner: {
      width: "100%",
      maxWidth: 680,
    },
    title: {
      fontSize: 26,
      fontWeight: "800",
      color: t.text,
      marginBottom: 4,
    },
    meta: {
      fontSize: 14,
      color: t.muted,
      marginBottom: 16,
    },
    section: {
      marginTop: 16,
    },
    heading: {
      fontSize: 18,
      fontWeight: "700",
      color: t.primary,
      marginBottom: 6,
    },
    paragraph: {
      fontSize: 16,
      lineHeight: 24,
      color: t.text,
      marginBottom: 8,
    },
  });
}
