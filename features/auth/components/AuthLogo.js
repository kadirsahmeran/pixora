import { StyleSheet, Text, View } from "react-native";
import { Colors } from "../../../constants/colors";

export default function AuthLogo({ subText }) {
  return (
    <View style={styles.logoSection}>
      <Text style={styles.appName}>Pixora</Text>
      <Text style={styles.appSub}>{subText}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  logoSection: {
    alignItems: "center",
    marginBottom: 36,
  },

  appName: {
    color: Colors.neutral100,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  appSub: {
    color: Colors.neutral300,
    fontSize: 14,
    marginTop: 4,
  },
});
