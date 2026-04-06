import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from "react-native";
import { FolderOpen, Image as ImageIcon } from "lucide-react-native";
import { Colors } from "../../../constants/colors";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");
const H_PADDING = 16;
const CARD_WIDTH = width - H_PADDING * 2;
const CARD_HEIGHT = 180;

export default function CollectionCard({ collection, onPress, onLongPress }) {
  const hasCover = !!collection.cover_url;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(collection)}
      onLongPress={() => onLongPress?.(collection)}
      delayLongPress={400}
      activeOpacity={0.88}
    >
      {/* Kapak fotoğrafı veya placeholder */}
      {hasCover ? (
        <Image
          source={{ uri: collection.cover_url }}
          style={styles.cover}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.placeholder}>
          <FolderOpen size={36} color={Colors.neutral400} strokeWidth={1.5} />
        </View>
      )}

      {/* Alt gradient overlay */}
      <LinearGradient
        colors={[Colors.transparent, Colors.dark100_85]}
        style={styles.gradient}
      >
        <Text style={styles.name} numberOfLines={1}>
          {collection.name}
        </Text>
        <View style={styles.meta}>
          <ImageIcon size={12} color={Colors.neutral300} strokeWidth={1.75} />
          <Text style={styles.count}>{collection.photo_count ?? 0} photos</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: Colors.dark300,
    alignSelf: "center",
  },
  cover: {
    ...StyleSheet.absoluteFillObject,
  },
  placeholder: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.dark300,
    borderWidth: 1,
    borderColor: Colors.dark500,
    borderRadius: 16,
  },
  gradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 4,
  },
  name: {
    color: Colors.neutral100,
    fontSize: 16,
    fontWeight: "700",
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  count: {
    color: Colors.neutral300,
    fontSize: 12,
    fontWeight: "500",
  },
});
