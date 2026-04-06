import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
} from "react-native";
import { Colors } from "../../../constants/colors";

export default function AuthRedirect({ text, linkText, onPress }) {
  const handlePress = () => {
    // Sayfa geçişi öncesi klavyeyi kapatmak o beyaz parlamayı engeller
    Keyboard.dismiss();
    onPress();
  };

  return (
    <View style={styles.redirectRow}>
      <Text style={styles.redirectText}>{text} </Text>
      <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
        <Text style={styles.redirectLink}>{linkText}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  redirectRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20, // İsteğe bağlı, kart içindeki boşluk için
  },
  redirectText: {
    color: Colors.neutral300,
    fontSize: 14,
  },
  redirectLink: {
    color: Colors.teal400,
    fontSize: 14,
    fontWeight: "700",
  },
});
