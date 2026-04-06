import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { Clock, X, Trash2, Search } from "lucide-react-native";
import { Colors } from "../constants/colors";

export default function RecentSearches({
  history,
  onSelect,
  onRemove,
  onClear,
}) {
  // Geçmiş yoksa boş durum
  if (history.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIcon}>
          <Search size={32} color={Colors.neutral400} strokeWidth={1.5} />
        </View>
        <Text style={styles.emptyTitle}>Search for anything</Text>
        <Text style={styles.emptySubtitle}>
          Discover millions of photos from photographers around the world.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Başlık + Temizle */}
      <View style={styles.header}>
        <Text style={styles.title}>Recent Searches</Text>
        <TouchableOpacity
          onPress={onClear}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Trash2 size={16} color={Colors.neutral400} strokeWidth={1.75} />
        </TouchableOpacity>
      </View>

      {/* Chip'ler */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {history.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.chip}
            onPress={() => onSelect(item.query)}
            activeOpacity={0.7}
          >
            <Clock size={13} color={Colors.neutral400} strokeWidth={1.75} />
            <Text style={styles.chipText}>{item.query}</Text>
            <TouchableOpacity
              onPress={() => onRemove(item.id)}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <X size={13} color={Colors.neutral400} strokeWidth={2} />
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 24,
  },

  // Başlık
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  title: {
    color: Colors.neutral100,
    fontSize: 16,
    fontWeight: "700",
  },

  // Chip'ler
  chipsRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.dark300,
    borderWidth: 1,
    borderColor: Colors.dark500,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: {
    color: Colors.neutral200,
    fontSize: 13,
    fontWeight: "500",
  },

  // Boş durum
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    paddingTop: 80,
    gap: 12,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: Colors.dark300,
    borderWidth: 1,
    borderColor: Colors.dark500,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    color: Colors.neutral100,
    fontSize: 18,
    fontWeight: "700",
  },
  emptySubtitle: {
    color: Colors.neutral400,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },
});
