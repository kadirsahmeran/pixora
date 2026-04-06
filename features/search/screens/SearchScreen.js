import { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Colors } from "../../../constants/colors";
import useSearchPhotos from "../../../hooks/useSearchPhotos";
import useSearchHistory from "../../../hooks/useSearchHistory";
import PhotoCard from "../../../components/PhotoCard";
import SearchInput from "../../../components/SearchInput";
import RecentSearches from "../../../components/RecentSearches";
import ScreenWrapper from "../../../components/ScreenWrapper";

const CARD_GAP = 16;

export default function SearchScreen({ navigation }) {
  const [inputValue, setInputValue] = useState("");
  const [activeQuery, setActiveQuery] = useState("");

  const {
    photos,
    total,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useSearchPhotos(activeQuery);

  const { history, addToHistory, removeFromHistory, clearHistory } =
    useSearchHistory();

  // Aramayı çalıştır
  const handleSubmit = useCallback(() => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setActiveQuery(trimmed);
    addToHistory(trimmed);
  }, [inputValue, addToHistory]);

  // Geçmişten seç
  const handleHistorySelect = useCallback(
    (query) => {
      setInputValue(query);
      setActiveQuery(query);
      addToHistory(query);
    },
    [addToHistory],
  );

  // Input temizle
  const handleClear = useCallback(() => {
    setInputValue("");
    setActiveQuery("");
  }, []);

  // Infinite scroll
  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handlePhotoPress = useCallback(
    (photo) => {
      navigation.navigate("PhotoDetail", { photo });
    },
    [navigation],
  );

  const renderPhoto = useCallback(
    ({ item }) => <PhotoCard photo={item} onPress={handlePhotoPress} />,
    [handlePhotoPress],
  );

  const renderHeader = useCallback(() => {
    if (!activeQuery) return null;
    return (
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsCount}>
          {total.toLocaleString()} results
        </Text>
        <Text style={styles.resultsQuery} numberOfLines={1}>
          for "{activeQuery}"
        </Text>
      </View>
    );
  }, [activeQuery, total]);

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
          <Text style={styles.errorText}>Something went wrong. Try again.</Text>
        </View>
      );
    if (activeQuery && !isLoading)
      return (
        <View style={styles.centered}>
          <Text style={styles.noResults}>
            No results found for "{activeQuery}"
          </Text>
        </View>
      );
    return null;
  }, [isLoading, isError, activeQuery]);

  return (
    <ScreenWrapper edges={["left", "right"]}>
      {/* Sabit arama input'u */}
      <SearchInput
        value={inputValue}
        onChangeText={setInputValue}
        onSubmit={handleSubmit}
        onClear={handleClear}
      />

      {/* Boş durum — geçmiş aramalar */}
      {!activeQuery && (
        <RecentSearches
          history={history}
          onSelect={handleHistorySelect}
          onRemove={removeFromHistory}
          onClear={clearHistory}
        />
      )}

      {/* Sonuçlar */}

      {activeQuery && (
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
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        />
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingBottom: 24,
  },

  // Sonuç başlığı
  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingTop: 20,
    paddingBottom: 14,
  },
  resultsCount: {
    color: Colors.teal400,
    fontSize: 15,
    fontWeight: "700",
  },
  resultsQuery: {
    color: Colors.neutral300,
    fontSize: 15,
    flex: 1,
  },

  // States
  centered: {
    paddingTop: 80,
    alignItems: "center",
    paddingHorizontal: 32,
  },
  errorText: {
    color: Colors.neutral300,
    fontSize: 14,
    textAlign: "center",
  },
  noResults: {
    color: Colors.neutral300,
    fontSize: 15,
    textAlign: "center",
    lineHeight: 24,
  },
  loadMore: {
    paddingVertical: 24,
    alignItems: "center",
  },
});
