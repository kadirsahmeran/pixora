import { useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import useCollectionActions from "../../../hooks/useCollectionActions";
import Toast from "react-native-toast-message";
import { ArrowLeft, Image as ImageIcon } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../../../constants/colors";
import useCollectionPhotos from "../../../hooks/useCollectionPhotos";
import PhotoCard from "../../../components/PhotoCard";
import ScreenWrapper from "../../../components/ScreenWrapper";
import RemoveSheet from "../../../components/RemoveSheet";

const CARD_GAP = 16;

export default function CollectionDetailScreen({ navigation, route }) {
  const { collection } = route.params;
  const insets = useSafeAreaInsets();
  const { photos, isLoading, isError, refetch } = useCollectionPhotos(
    collection.id,
  );
  const { removeFromCollection, isRemoving } = useCollectionActions();
  const removeSheetRef = useRef(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const handlePhotoPress = useCallback(
    (photo) => {
      navigation.navigate("PhotoDetail", { photo });
    },
    [navigation],
  );
  const handlePhotoLongPress = useCallback((photo) => {
    setSelectedPhoto(photo);
    removeSheetRef.current?.expand();
  }, []);
  const handleRemoveConfirm = useCallback(async () => {
    if (!selectedPhoto) return;
    try {
      await removeFromCollection({
        collectionId: collection.id,
        photoId: selectedPhoto.id,
      });
      removeSheetRef.current?.close();
      refetch();
      Toast.show({
        type: "success",
        text1: "Photo removed",
        text2: "Removed from collection.",
      });
    } catch {
      Toast.show({
        type: "error",
        text1: "Something went wrong",
        text2: "Could not remove photo.",
      });
    }
  }, [selectedPhoto, collection.id, removeFromCollection, refetch]);

  const renderPhoto = useCallback(
    ({ item }) => (
      <PhotoCard
        photo={item}
        onPress={handlePhotoPress}
        onLongPress={handlePhotoLongPress}
      />
    ),
    [handlePhotoPress, handlePhotoLongPress],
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
          <ImageIcon size={32} color={Colors.neutral400} strokeWidth={1.5} />
        </View>
        <Text style={styles.emptyTitle}>No photos yet</Text>
        <Text style={styles.emptySubtitle}>
          Add photos to this collection from the photo detail screen.
        </Text>
      </View>
    );
  };

  return (
    <ScreenWrapper edges={["bottom", "left", "right"]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={20} color={Colors.neutral100} strokeWidth={2} />
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {collection.name}
          </Text>
          <Text style={styles.headerCount}>{photos.length ?? 0} photos</Text>
        </View>
      </View>

      {/* Fotoğraf listesi */}
      <FlatList
        data={photos}
        keyExtractor={(item) => item._key ?? item.id}
        renderItem={renderPhoto}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.list,
          photos.length === 0 && styles.listEmpty,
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
      <RemoveSheet
        bottomSheetRef={removeSheetRef}
        onConfirm={handleRemoveConfirm}
        isRemoving={isRemoving}
        title={`Removed from "${collection?.name}" collection`}
        subtitle={`Remove this photo from your "${collection?.name}" collection?`}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingBottom: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.dark200,
    alignItems: "center",
    justifyContent: "center",
  },
  headerInfo: {
    flex: 1,
    gap: 2,
  },
  headerTitle: {
    color: Colors.neutral100,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  headerCount: {
    color: Colors.neutral400,
    fontSize: 13,
  },

  // List
  list: {
    paddingTop: 16,
    paddingBottom: 24,
  },
  listEmpty: {
    flexGrow: 1,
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
});
