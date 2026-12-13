import { Link, useFocusEffect } from "expo-router";
import { Image } from "expo-image";
import { useCallback, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";

import { BarcodeImage } from "@/components/barcode-image";
import { CanopyEdge, Sparkles } from "@/components/carousel-decor";
import {
  deleteBarcode,
  displayName,
  loadBarcodes,
  renameBarcode,
  type SavedBarcode,
  typeLabel,
} from "@/lib/barcodes";
import { type Theme, useTheme } from "@/lib/theme";

const CAROUSEL_ART = require("../../assets/images/splash-icon.png");

export default function Home() {
  const { width, height } = useWindowDimensions();
  const [barcodes, setBarcodes] = useState<SavedBarcode[] | null>(null);
  const [index, setIndex] = useState(0);
  const [listHeight, setListHeight] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  // Reload whenever the screen comes back into focus, e.g. after scanning.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadBarcodes().then((list) => {
        if (!active) return;
        setBarcodes(list);
        setIndex(0);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / width);
    if (next !== index) setIndex(next);
  };

  const startRename = (item: SavedBarcode) => {
    setDraftName(item.name ?? "");
    setEditingId(item.id);
  };

  const finishRename = async () => {
    if (!editingId) return;
    const id = editingId;
    setEditingId(null);
    setBarcodes(await renameBarcode(id, draftName));
  };

  const remove = (item: SavedBarcode) => {
    const doDelete = async () => setBarcodes(await deleteBarcode(item.id));
    if (Platform.OS === "web") {
      if (window.confirm(`Delete "${displayName(item)}"?`)) doDelete();
      return;
    }
    Alert.alert(`Delete "${displayName(item)}"?`, `${typeLabel(item.type)}: ${item.data}`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: doDelete },
    ]);
  };

  if (barcodes === null) return <View style={styles.empty} />;

  if (barcodes.length === 0) {
    return (
      <View style={styles.empty}>
        <Sparkles />
        <CanopyEdge />
        <Image
          source={CAROUSEL_ART}
          style={styles.emptyArt}
          contentFit="contain"
          accessibilityLabel="A carousel of unicorns"
        />
        <Text style={styles.title}>No barcodes yet</Text>
        <Text style={styles.subtitle}>
          Tap + to add a loyalty card, ticket or anything with a barcode to
          your carousel.
        </Text>
        <Link href="/scan" asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>Scan a barcode</Text>
          </Pressable>
        </Link>
      </View>
    );
  }

  const cardWidth = Math.min(width - 48, 520);
  const cardMaxHeight = Math.min(height * 0.45, 360);

  return (
    <View style={styles.container}>
      <Sparkles />
      <CanopyEdge />
      <FlatList
        style={styles.list}
        onLayout={(e) => setListHeight(e.nativeEvent.layout.height)}
        data={barcodes}
        keyExtractor={(b) => b.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={[styles.page, { width, height: listHeight }]}>
            <View style={[styles.card, { width: cardWidth }]}>
              <BarcodeImage
                data={item.data}
                type={item.type}
                maxWidth={cardWidth - 32}
                maxHeight={cardMaxHeight}
              />
              <Text style={styles.meta} numberOfLines={2} selectable>
                {typeLabel(item.type)} · {item.data}
              </Text>
              <View style={styles.actions}>
                <Pressable onPress={() => startRename(item)} hitSlop={8}>
                  <Text style={styles.action}>Rename</Text>
                </Pressable>
                <Pressable onPress={() => remove(item)} hitSlop={8}>
                  <Text style={[styles.action, styles.delete]}>Delete</Text>
                </Pressable>
              </View>
              <View style={styles.nameRow}>
                {editingId === item.id ? (
                  <TextInput
                    style={[styles.name, styles.nameInput]}
                    value={draftName}
                    onChangeText={setDraftName}
                    onSubmitEditing={finishRename}
                    onBlur={finishRename}
                    placeholder="Name this barcode"
                    placeholderTextColor={theme.muted}
                    autoFocus
                    maxLength={60}
                    returnKeyType="done"
                    accessibilityLabel="Barcode name"
                  />
                ) : (
                  <Pressable
                    onPress={() => startRename(item)}
                    accessibilityRole="button"
                    accessibilityHint="Rename this barcode"
                  >
                    <Text
                      style={[styles.name, !item.name && styles.nameMissing]}
                      numberOfLines={2}
                    >
                      {displayName(item)}
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>
          </View>
        )}
      />
      {barcodes.length > 1 && (
        <View style={styles.dots}>
          {barcodes.map((b, i) => (
            <View
              key={b.id}
              style={[styles.dot, i === index && styles.dotActive]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    list: {
      flex: 1,
    },
    page: {
      alignItems: "center",
      justifyContent: "center",
    },
    card: {
      alignItems: "center",
      gap: 10,
      padding: 16,
      borderRadius: 24,
      borderWidth: 3,
      borderColor: t.gold,
      backgroundColor: t.surface,
      shadowColor: t.accent,
      shadowOpacity: 0.25,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 4 },
      elevation: 4,
    },
    meta: {
      marginTop: 4,
      fontSize: 14,
      color: t.muted,
      textAlign: "center",
    },
    actions: {
      flexDirection: "row",
      gap: 24,
    },
    action: {
      fontSize: 15,
      fontWeight: "600",
      color: t.primary,
    },
    delete: {
      color: t.danger,
    },
    nameRow: {
      alignSelf: "stretch",
      marginTop: 6,
      paddingTop: 14,
      borderTopWidth: 2,
      borderTopColor: t.border,
      borderStyle: "dashed",
      alignItems: "center",
    },
    name: {
      fontSize: 24,
      fontWeight: "800",
      color: t.text,
      textAlign: "center",
    },
    nameMissing: {
      color: t.muted,
      fontWeight: "600",
    },
    nameInput: {
      alignSelf: "stretch",
      paddingVertical: 4,
      borderBottomWidth: 2,
      borderBottomColor: t.primary,
    },
    dots: {
      flexDirection: "row",
      justifyContent: "center",
      flexWrap: "wrap",
      gap: 8,
      paddingBottom: 32,
      paddingHorizontal: 24,
    },
    dot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: t.dot,
    },
    dotActive: {
      width: 26,
      backgroundColor: t.accent,
    },
    empty: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
      gap: 12,
    },
    emptyArt: {
      width: 220,
      height: 220,
    },
    title: {
      fontSize: 26,
      fontWeight: "800",
      color: t.text,
    },
    subtitle: {
      fontSize: 16,
      color: t.muted,
      textAlign: "center",
      maxWidth: 360,
    },
    button: {
      marginTop: 8,
      backgroundColor: t.primary,
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderRadius: 999,
    },
    buttonText: {
      color: t.onPrimary,
      fontSize: 16,
      fontWeight: "600",
    },
  });
}
