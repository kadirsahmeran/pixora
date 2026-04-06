import { useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { Heart } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { Colors } from "../../../constants/colors";
import useFavorites from "../../../hooks/useFavorites";
import PhotoCard from "../../../components/PhotoCard";
import ScreenWrapper from "../../../components/ScreenWrapper";
import RemoveSheet from "../../../components/RemoveSheet";

const CARD_GAP = 16;

export default function FavoritesScreen({ navigation }) {
  const removeSheetRef = useRef(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const { favorites, isLoading, isError, refetch, removeFavorite, isRemoving } =
    useFavorites();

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
      await removeFavorite(selectedPhoto.id);
      removeSheetRef.current?.close();
      Toast.show({
        type: "success",
        text1: "Removed from favorites",
      });
    } catch {
      Toast.show({
        type: "error",
        text1: "Something went wrong",
        text2: "Could not remove from favorites.",
      });
    }
  }, [selectedPhoto, removeFavorite]);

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
          <Heart size={36} color={Colors.neutral400} strokeWidth={1.5} />
        </View>
        <Text style={styles.emptyTitle}>No favorites yet</Text>
        <Text style={styles.emptySubtitle}>
          Photos you favorite will appear here.
        </Text>
      </View>
    );
  };

  return (
    <ScreenWrapper edges={["bottom", "left", "right"]}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item._key ?? item.id}
        renderItem={renderPhoto}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Favorites</Text>
            {favorites.length > 0 && (
              <Text style={styles.headerCount}>
                {favorites.length} photo{favorites.length !== 1 ? "s" : ""}
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.list,
          favorites.length === 0 && styles.listEmpty,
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

      {/* Remove Sheet */}
      <RemoveSheet
        bottomSheetRef={removeSheetRef}
        onConfirm={handleRemoveConfirm}
        isRemoving={isRemoving}
        title="Remove from Favorites"
        subtitle="Remove this photo from your favorites?"
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingBottom: 24,
  },
  listEmpty: {
    flexGrow: 1,
  },
  header: {
    paddingTop: 24,
    paddingBottom: 20,
    gap: 4,
  },
  headerTitle: {
    color: Colors.neutral100,
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  headerCount: {
    color: Colors.neutral400,
    fontSize: 13,
  },
  centered: {
    paddingTop: 80,
    alignItems: "center",
  },
  errorText: {
    color: Colors.neutral300,
    fontSize: 14,
    textAlign: "center",
  },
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
