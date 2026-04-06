import { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
} from "react-native";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetFlatList,
} from "@gorhom/bottom-sheet";
import { FolderOpen, Check } from "lucide-react-native";
import { Colors } from "../../../constants/colors";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * AddToCollectionSheet
 *
 * Props:
 * - bottomSheetRef  → useRef
 * - collections     → koleksiyon listesi
 * - onSelect        → (collection) => void
 * - isAdding        → loading state
 * - addedIds        → Set — bu fotoğrafın eklendiği koleksiyon id'leri
 */
export default function AddToCollectionSheet({
  bottomSheetRef,
  collections,
  onToggle,
  addedIds = new Set(),
}) {
  const insets = useSafeAreaInsets();
  const [loadingId, setLoadingId] = useState(null);

  const renderBackdrop = useCallback(
    (props) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.6}
      />
    ),
    [],
  );

  const renderItem = useCallback(
    ({ item }) => {
      const isAdded = addedIds.has(item.id);
      const isLoading = loadingId === item.id;
      return (
        <TouchableOpacity
          style={[styles.item, isAdded && styles.itemAdded]}
          onPress={async () => {
            if (loadingId) return;
            setLoadingId(item.id);
            try {
              await onToggle(item, addedIds.has(item.id));
            } finally {
              setLoadingId(null);
            }
          }}
          activeOpacity={0.7}
          disabled={!!loadingId}
        >
          {/* Kapak */}
          <View style={styles.coverBox}>
            {item.cover_url ? (
              <Image
                source={{ uri: item.cover_url }}
                style={styles.cover}
                resizeMode="cover"
              />
            ) : (
              <FolderOpen
                size={20}
                color={Colors.neutral400}
                strokeWidth={1.5}
              />
            )}
          </View>

          {/* Bilgi */}
          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.count}>{item.photo_count ?? 0} photos</Text>
          </View>

          {/* Eklenmiş işareti */}
          {isAdded && !isLoading && (
            <View style={styles.checkBox}>
              <Check size={14} color={Colors.teal400} strokeWidth={2.5} />
            </View>
          )}

          {/* Loading */}
          {isLoading && (
            <ActivityIndicator size="small" color={Colors.teal400} />
          )}
        </TouchableOpacity>
      );
    },
    [addedIds],
  );

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={["50%"]}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      backgroundStyle={styles.sheetBg}
      handleIndicatorStyle={styles.handle}
    >
      {/* Başlık */}
      <View style={styles.header}>
        <Text style={styles.title}>Add to Collection</Text>
        <Text style={styles.subtitle}>
          {collections.length} collection{collections.length !== 1 ? "s" : ""}
        </Text>
      </View>

      {/* Liste */}
      <BottomSheetFlatList
        data={collections}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 16 },
        ]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        showsVerticalScrollIndicator={false}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetBg: {
    backgroundColor: Colors.dark200,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: Colors.dark500,
  },
  handle: {
    backgroundColor: Colors.dark500,
    width: 36,
  },

  // Başlık
  header: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark500,
  },
  title: {
    color: Colors.neutral100,
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  subtitle: {
    color: Colors.neutral400,
    fontSize: 13,
    marginTop: 2,
  },

  // Liste
  list: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.dark400,
    marginHorizontal: 4,
  },

  // Item
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: 12,
  },
  itemAdded: {
    backgroundColor: Colors.teal400_15,
    paddingHorizontal: 10,
    marginHorizontal: -6,
  },
  coverBox: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: Colors.dark300,
    borderWidth: 1,
    borderColor: Colors.dark500,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  cover: {
    width: "100%",
    height: "100%",
  },
  info: {
    flex: 1,
    gap: 3,
  },
  name: {
    color: Colors.neutral100,
    fontSize: 15,
    fontWeight: "600",
  },
  count: {
    color: Colors.neutral400,
    fontSize: 12,
  },
  checkBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: Colors.teal400_15,
    borderWidth: 1.5,
    borderColor: Colors.teal400,
    alignItems: "center",
    justifyContent: "center",
  },
});
