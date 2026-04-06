import { useRef, useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { Plus, FolderOpen } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { Colors } from "../../../constants/colors";
import useCollections from "../../../hooks/useCollections";
import CollectionCard from "../components/CollectionCard";
import CreateCollectionSheet from "../components/CreateCollectionSheet";
import ScreenWrapper from "../../../components/ScreenWrapper";
import RemoveSheet from "../../../components/RemoveSheet";

const CARD_GAP = 16;

export default function CollectionsScreen({ navigation }) {
  const createSheetRef = useRef(null);
  const deleteSheetRef = useRef(null);
  const [selectedCollection, setSelectedCollection] = useState(null);

  const {
    collections,
    isLoading,
    isError,
    refetch,
    createCollection,
    deleteCollection,
    isDeleting,
  } = useCollections();

  const handleLongPress = useCallback((collection) => {
    setSelectedCollection(collection);
    deleteSheetRef.current?.expand();
  }, []);

  const handleDelete = useCallback(
    async (id) => {
      try {
        await deleteCollection(id);
        Toast.show({
          type: "success",
          text1: "Collection deleted",
        });
      } catch {
        Toast.show({
          type: "error",
          text1: "Something went wrong",
          text2: "Could not delete collection.",
        });
      }
    },
    [deleteCollection],
  );

  const handleCreate = useCallback(
    async (name) => {
      try {
        await createCollection(name);
        Toast.show({
          type: "success",
          text1: "Collection created",
          text2: `"${name}" is ready to use.`,
        });
      } catch {
        Toast.show({
          type: "error",
          text1: "Something went wrong",
          text2: "Could not create collection. Try again.",
        });
      }
    },
    [createCollection],
  );

  const handleCardPress = useCallback(
    (collection) => {
      navigation.navigate("CollectionDetail", { collection });
    },
    [navigation],
  );

  const renderCard = useCallback(
    ({ item }) => (
      <CollectionCard
        collection={item}
        onPress={handleCardPress}
        onLongPress={handleLongPress}
      />
    ),
    [handleCardPress],
  );

  const renderEmpty = () => {
    if (isLoading)
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.teal400} />
        </View>
      );
    if (isError)
      return (
        <View style={styles.centered}>
          <Text style={styles.errorText}>
            Something went wrong. Pull to refresh.
          </Text>
        </View>
      );
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIcon}>
          <FolderOpen size={36} color={Colors.neutral400} strokeWidth={1.5} />
        </View>
        <Text style={styles.emptyTitle}>No collections yet</Text>
        <Text style={styles.emptySubtitle}>
          Save your favorite photos into collections to find them easily later.
        </Text>
        <TouchableOpacity
          style={styles.emptyBtn}
          onPress={() => createSheetRef.current?.expand()}
          activeOpacity={0.85}
        >
          <Plus size={18} color={Colors.dark100} strokeWidth={2.5} />
          <Text style={styles.emptyBtnText}>Create Collection</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <ScreenWrapper edges={["left", "right"]}>
      <FlatList
        data={collections}
        keyExtractor={(item) => item.id}
        renderItem={renderCard}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>My Collections</Text>
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => createSheetRef.current?.expand()}
              activeOpacity={0.8}
            >
              <Plus size={18} color={Colors.teal400} strokeWidth={2.5} />
              <Text style={styles.addBtnText}>New</Text>
            </TouchableOpacity>
          </View>
        }
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.list,
          collections.length === 0 && styles.listEmpty,
        ]}
        ItemSeparatorComponent={() => <View style={{ height: CARD_GAP }} />}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={refetch}
            tintColor={Colors.teal400}
            colors={[Colors.teal400]}
          />
        }
      />

      {/* Create Collection Sheet */}
      <CreateCollectionSheet
        bottomSheetRef={createSheetRef}
        onCreate={handleCreate}
      />
      <RemoveSheet
        bottomSheetRef={deleteSheetRef}
        title="Delete Collection"
        subtitle={`Are you sure want to delete "${selectedCollection?.name}"?`}
        onConfirm={() => handleDelete(selectedCollection?.id)}
        isRemoving={isDeleting}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  listEmpty: {
    flexGrow: 1,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 24,
    paddingBottom: 20,
  },
  headerTitle: {
    color: Colors.neutral100,
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.teal400_15,
    borderWidth: 1,
    borderColor: Colors.teal400,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  addBtnText: {
    color: Colors.teal400,
    fontSize: 13,
    fontWeight: "700",
  },

  // States
  centered: {
    paddingTop: 80,
    alignItems: "center",
  },
  errorText: {
    color: Colors.neutral300,
    fontSize: 14,
    textAlign: "center",
  },

  // Empty
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 12,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: Colors.dark300,
    borderWidth: 1,
    borderColor: Colors.dark500,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    color: Colors.neutral100,
    fontSize: 20,
    fontWeight: "700",
  },
  emptySubtitle: {
    color: Colors.neutral400,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },
  emptyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.teal400,
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginTop: 8,
    shadowColor: Colors.teal400,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyBtnText: {
    color: Colors.dark100,
    fontSize: 15,
    fontWeight: "700",
  },
});
