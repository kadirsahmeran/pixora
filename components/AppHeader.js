import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Menu } from "lucide-react-native";
import { Colors } from "../constants/colors";
import { useAuth } from "../context/AuthContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * AppHeader
 *
 * Props:
 * - rightIcon → opsiyonel sağ aksiyon (JSX), verilmezse @username gösterilir
 */
export default function AppHeader({ rightIcon }) {
  const navigation = useNavigation();
  const { profile } = useAuth();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 6 }]}>
      {/* Sol — Menu + Logo */}
      <View style={styles.left}>
        <TouchableOpacity
          style={styles.menuBtn}
          onPress={() => navigation.openDrawer()}
          activeOpacity={0.7}
        >
          <Menu size={20} color={Colors.neutral100} strokeWidth={1.75} />
        </TouchableOpacity>

        <Text style={styles.logo}>Pixora</Text>
      </View>

      {/* Sağ — @username veya özel ikon */}
      {rightIcon ?? (
        <TouchableOpacity
          style={styles.usernameBtn}
          onPress={() => navigation.navigate("MainTabs", { screen: "Profile" })}
          activeOpacity={0.7}
        >
          <Text style={styles.username}>@{profile?.username ?? "user"}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: Colors.dark150,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark200,
  },

  // Sol
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  menuBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.dark200,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    color: Colors.neutral100,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.5,
  },

  // Sağ
  usernameBtn: {
    backgroundColor: Colors.dark200,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  username: {
    color: Colors.teal400,
    fontSize: 13,
    fontWeight: "600",
  },
});
