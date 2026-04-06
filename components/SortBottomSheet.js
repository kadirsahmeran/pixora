import { useRef, useCallback } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { Check, TrendingUp, Clock } from "lucide-react-native";
import { Colors } from "../constants/colors";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ── Filtre tanımları ───────────────────────────────────────
export const PHOTO_SORT_OPTIONS = [
  {
    value: "popular",
    label: "Popular",
    description: "Most liked photos",
    Icon: TrendingUp,
  },
  {
    value: "latest",
    label: "Latest",
    description: "Most recently added",
    Icon: Clock,
  },
];

export const SEARCH_SORT_OPTIONS = [
  {
    value: "relevant",
    label: "Most Relevant",
    description: "Best match for your query",
    Icon: TrendingUp,
  },
  {
    value: "latest",
    label: "Latest",
    description: "Most recently added",
    Icon: Clock,
  },
];

/**
 * SortBottomSheet
 *
 * Props:
 * - bottomSheetRef → useRef ile dışarıdan kontrol edilir
 * - options        → PHOTO_SORT_OPTIONS veya SEARCH_SORT_OPTIONS
 * - selected       → seçili value
 * - onSelect       → (value) => void
 * - title          → başlık
 */
export default function SortBottomSheet({
  bottomSheetRef,
  options,
  selected,
  onSelect,
  title = "Sort by",
}) {
  const insets = useSafeAreaInsets();

  const handleSelect = (value) => {
    onSelect(value);
    bottomSheetRef.current?.close();
  };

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

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={["35%"]}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      backgroundStyle={styles.sheetBg}
      handleIndicatorStyle={styles.handle}
    >
      <BottomSheetView
        style={[styles.content, { paddingBottom: insets.bottom + 16 }]}
      >
        {/* Başlık */}
        <Text style={styles.title}>{title}</Text>

        {/* Seçenekler */}
        <View style={styles.options}>
          {options.map(({ value, label, description, Icon }) => {
            const isSelected = selected === value;
            return (
              <TouchableOpacity
                key={value}
                style={[styles.option, isSelected && styles.optionSelected]}
                onPress={() => handleSelect(value)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.optionIcon,
                    isSelected && styles.optionIconSelected,
                  ]}
                >
                  <Icon
                    size={18}
                    color={isSelected ? Colors.teal400 : Colors.neutral400}
                    strokeWidth={1.75}
                  />
                </View>

                <View style={styles.optionText}>
                  <Text
                    style={[
                      styles.optionLabel,
                      isSelected && styles.optionLabelSelected,
                    ]}
                  >
                    {label}
                  </Text>
                  <Text style={styles.optionDescription}>{description}</Text>
                </View>

                {isSelected && (
                  <Check size={18} color={Colors.teal400} strokeWidth={2.5} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </BottomSheetView>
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
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  title: {
    color: Colors.neutral100,
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  options: {
    gap: 8,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: 14,
    backgroundColor: Colors.dark300,
    borderWidth: 1.5,
    borderColor: Colors.dark500,
  },
  optionSelected: {
    backgroundColor: Colors.teal400_15,
    borderColor: Colors.teal400,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.dark400,
    alignItems: "center",
    justifyContent: "center",
  },
  optionIconSelected: {
    backgroundColor: Colors.teal400_15,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionLabel: {
    color: Colors.neutral200,
    fontSize: 15,
    fontWeight: "600",
  },
  optionLabelSelected: {
    color: Colors.teal400,
  },
  optionDescription: {
    color: Colors.neutral400,
    fontSize: 12,
  },
});
