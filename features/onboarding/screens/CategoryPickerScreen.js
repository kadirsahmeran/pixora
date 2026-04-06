import { useState, useCallback } from "react";
import { FlatList, StyleSheet } from "react-native";
import { useAuth } from "../../../context/AuthContext";
import ScreenWrapper from "../../../components/ScreenWrapper";
import CategoryCard from "../components/CategoryCard";
import CategoryHeader from "../components/CategoryHeader";
import CategoryFooter from "../components/CategoryFooter";
import { CATEGORIES } from "../../../data/categories";
import Toast from "react-native-toast-message";

const MIN_SELECT = 3;

export default function CategoryPickerScreen({ route, navigation }) {
  const isEditing = route?.params?.isEditing ?? false;
  console.log(isEditing);
  const { completeOnboarding, updateProfile, profile } = useAuth();
  const [selected, setSelected] = useState(
    isEditing ? (profile?.selected_categories ?? []) : [],
  );
  const [loading, setLoading] = useState(false);

  const handleToggle = useCallback((id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  }, []);
  const renderItem = useCallback(
    ({ item }) => (
      <CategoryCard
        item={item}
        isSelected={selected.includes(item.id)}
        onPress={handleToggle}
      />
    ),
    [selected, handleToggle],
  );

  const handleComplete = async () => {
    if (selected.length < MIN_SELECT) return;
    console.log("handleComplete fonksiyonu çalıştırıldı");
    setLoading(true);

    if (isEditing) {
      console.log("edit modu");
      const prev = profile?.selected_categories ?? [];
      const hasChanged =
        selected.length !== prev.length ||
        selected.some((id) => !prev.includes(id));

      await updateProfile({ selected_categories: selected });
      setLoading(false);
      navigation.goBack();
      if (hasChanged) {
        Toast.show({
          type: "success",
          text1: "Categories updated",
          text2: "Your feed will reflect your new interests.",
        });
      }
    } else {
      await completeOnboarding(selected);
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper
      withHorizontalPadding={false}
      edges={["left", "right", "bottom", !isEditing && "top"]}
    >
      <FlatList
        data={CATEGORIES}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <CategoryHeader
            selectedCount={selected.length}
            totalCount={CATEGORIES.length}
            isEditing={isEditing}
          />
        }
      />

      <CategoryFooter
        isReady={selected.length >= MIN_SELECT}
        loading={loading}
        onPress={handleComplete}
        isEditing={isEditing}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 20, // Kenarlardan boşluk
    paddingTop: 16,
    paddingBottom: 40, // Footer'ın altında kalmaması için
  },
  row: {
    justifyContent: "space-between", // Kartları iki yana yasla
    gap: 12, // Kartlar arasındaki yatay boşluk
  },
});
