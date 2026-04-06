import { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Colors } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import usePhotos from "../../../hooks/usePhotos";
import PhotoCard from "../../../components/PhotoCard";
import CategoryChips from "../../../components/CategoryChips";
import ScreenWrapper from "../../../components/ScreenWrapper";

const CARD_GAP = 16;

function buildCategories(selected = []) {
  return selected.map((key) => ({
    id: key,
    label: key.charAt(0).toUpperCase() + key.slice(1),
    query: key,
  }));
}

export default function HomeScreen({ navigation }) {
  const { profile } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categories = buildCategories(profile?.selected_categories);

  const {
    photos,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
    isFetching,
  } = usePhotos(selectedCategory);

  const handleCategorySelect = useCallback((id) => {
    setSelectedCategory(id);
  }, []);

  const handlePhotoPress = useCallback(
    (photo) => {
      navigation.navigate("PhotoDetail", { photo });
    },
    [navigation],
  );

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderPhoto = useCallback(
    ({ item }) => <PhotoCard photo={item} onPress={handlePhotoPress} />,
    [handlePhotoPress],
  );

  const renderHeader = useCallback(
    () => (
      <View style={styles.welcome}>
        <Text style={styles.greeting}>
          Hi, {profile?.username ?? "there"} 👋
        </Text>
        <Text style={styles.subtitle}>Discover today's best shots</Text>
      </View>
    ),
    [profile?.username],
  );

  const renderFooter = useCallback(() => {
    if (!isFetchingNextPage) return null;
    return (
      <View style={styles.loadMore}>
        <ActivityIndicator size="small" color={Colors.teal400} />
      </View>
    );
  }, [isFetchingNextPage]);

  const renderEmpty = useCallback(() => {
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
    return null;
  }, [isLoading, isError]);

  return (
    <ScreenWrapper edges={["left", "right"]}>
      {/* Sticky kategori chips — FlatList dışında, her zaman sabit */}
      <View style={styles.stickyChips}>
        <CategoryChips
          categories={categories}
          selected={selectedCategory}
          onSelect={handleCategorySelect}
        />
      </View>

      {/* Fotoğraf listesi */}
      <FlatList
        data={photos}
        keyExtractor={(item) => item._key ?? item.id}
        renderItem={renderPhoto}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: CARD_GAP }} />}
        showsVerticalScrollIndicator={false}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isFetchingNextPage}
            onRefresh={refetch}
            tintColor={Colors.teal400}
            colors={[Colors.teal400]}
          />
        }
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  // Sticky chips
  stickyChips: {
    backgroundColor: Colors.dark100,
    zIndex: 10,
  },

  // FlatList
  list: {
    paddingBottom: 24,
  },

  // Welcome
  welcome: {
    paddingTop: 24,
    paddingBottom: 16,
    gap: 6,
  },
  greeting: {
    color: Colors.neutral100,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  subtitle: {
    color: Colors.neutral300,
    fontSize: 14,
    fontWeight: "500",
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
  loadMore: {
    paddingVertical: 24,
    alignItems: "center",
  },
});
