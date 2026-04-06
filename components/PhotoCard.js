import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Heart } from "lucide-react-native";
import { Colors } from "../constants/colors";

const { width } = Dimensions.get("window");
const H_PADDING = 16;
export const CARD_WIDTH = width - H_PADDING * 2; // PhotoDetail gibi yerlerde kullanılabilir

export default function PhotoCard({ photo, onPress, onLongPress }) {
  const aspectRatio = photo.height / photo.width;
  const cardHeight = CARD_WIDTH * aspectRatio;

  return (
    <TouchableOpacity
      style={[styles.card, { height: cardHeight }]}
      onPress={() => onPress(photo)}
      onLongPress={() => onLongPress?.(photo)}
      activeOpacity={0.92}
    >
      {/* Fotoğraf */}
      <Image
        source={{ uri: photo.thumbUrl }}
        style={styles.image}
        resizeMode="cover"
      />

      {/* Alt gradient overlay */}
      <LinearGradient
        colors={[Colors.transparent, Colors.dark100_85]}
        style={styles.gradient}
      >
        {/* Fotoğrafçı adı */}
        <Text style={styles.photographer} numberOfLines={1}>
          {photo.photographer.name.length > 12
            ? `${photo.photographer.name.substring(0, 12)}...`
            : photo.photographer.name}
        </Text>

        {/* Like sayısı */}
        <View style={styles.likeRow}>
          <Heart
            size={12}
            color={Colors.red400}
            fill={Colors.red400}
            strokeWidth={0}
          />
          <Text style={styles.likeCount}>{formatLikes(photo.likes)}</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

function formatLikes(count) {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
  return String(count);
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: Colors.dark300,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
  },
  gradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 4,
  },
  photographer: {
    color: Colors.neutral100,
    fontSize: 13,
    fontWeight: "600",
  },
  likeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  likeCount: {
    color: Colors.neutral200,
    fontSize: 12,
    fontWeight: "500",
  },
});
