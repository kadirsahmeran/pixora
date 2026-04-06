import { TouchableOpacity, Text, View, StyleSheet } from "react-native";
import { Check } from "lucide-react-native";
import { Colors } from "../../../constants/colors";

export default function CategoryCard({ item, isSelected, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.card, isSelected && styles.cardSelected]}
      onPress={() => onPress(item.id)}
      activeOpacity={1}
    >
      {isSelected && (
        <View style={styles.checkBadge}>
          <Check size={12} color={Colors.dark100} strokeWidth={3} />
        </View>
      )}
      <Text style={styles.emoji}>{item.emoji}</Text>
      <Text style={[styles.label, isSelected && styles.labelSelected]}>
        {item.label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: Colors.dark200,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.dark500,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    position: "relative",
    marginBottom: 12,
  },
  cardSelected: {
    backgroundColor: Colors.teal400_15,
    borderColor: Colors.teal400,
    shadowColor: Colors.teal400,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  checkBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.teal400,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 36,
  },
  label: {
    color: Colors.neutral300,
    fontSize: 14,
    fontWeight: "600",
  },
  labelSelected: {
    color: Colors.teal400,
  },
});
