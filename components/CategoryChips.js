import { ScrollView, TouchableOpacity, Text, StyleSheet } from "react-native";
import { Colors } from "../constants/colors";

const ALL_CATEGORY = { id: "all", label: "All", query: "all" };

export default function CategoryChips({ categories, selected, onSelect }) {
  const items = [ALL_CATEGORY, ...categories];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {items.map((cat) => {
        const isSelected = selected === cat.id;
        return (
          <TouchableOpacity
            key={cat.id}
            style={[styles.chip, isSelected && styles.chipSelected]}
            onPress={() => onSelect(cat.id)}
            activeOpacity={0.7}
          >
            <Text style={[styles.label, isSelected && styles.labelSelected]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: Colors.dark300,
    borderWidth: 1,
    borderColor: Colors.dark500,
  },
  chipSelected: {
    backgroundColor: Colors.teal400,
    borderColor: Colors.teal400,
  },
  label: {
    color: Colors.neutral300,
    fontSize: 13,
    fontWeight: "600",
  },
  labelSelected: {
    color: Colors.dark100,
  },
});
