import { View, Text, StyleSheet } from "react-native";
import { Colors } from "../../../constants/colors";

const MIN_SELECT = 3;

export default function CategoryHeader({
  selectedCount,
  totalCount,
  isEditing,
}) {
  const remaining = MIN_SELECT - selectedCount;
  const progress = Math.min(selectedCount / totalCount, 1);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {isEditing ? "Edit\nCategories" : "Choose Your Interests"}
      </Text>

      <Text style={styles.subtitle}>
        {isEditing
          ? "Select categories to update your interests."
          : `Select at least ${MIN_SELECT} categories to create your personalized feed.`}
      </Text>

      {/* İlerleme çubuğu */}
      <View style={styles.progressRow}>
        <View style={styles.progressBar}>
          <View
            style={[styles.progressFill, { width: `${progress * 100}%` }]}
          />
        </View>
        <Text style={styles.progressText}>
          {selectedCount}/{totalCount}
        </Text>
      </View>

      {/* Kalan seçim ipucu */}
      {remaining > 0 && (
        <Text style={styles.hint}> Choose {remaining} more categories.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 12,
    paddingBottom: 20,
  },
  title: {
    color: Colors.neutral100,
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -0.8,
    lineHeight: 42,
    marginBottom: 10,
  },
  subtitle: {
    color: Colors.neutral300,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.dark400,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.teal400,
    borderRadius: 2,
  },
  progressText: {
    color: Colors.neutral300,
    fontSize: 13,
    fontWeight: "600",
    minWidth: 36,
    textAlign: "right",
  },
  hint: {
    color: Colors.neutral400,
    fontSize: 13,
  },
});
