import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight, Camera } from "lucide-react-native";
import { Colors } from "../../../constants/colors";
import ScreenWrapper from "../../../components/ScreenWrapper";
import CustomButton from "../../../components/CustomButton";

const { width, height } = Dimensions.get("window");

export default function WelcomeScreen({ navigation }) {
  return (
    <ScreenWrapper>
      {/* Dekoratif arka plan daireleri */}
      <View style={styles.bgCircle1} />
      <View style={styles.bgCircle2} />

      {/* Logo */}
      <View style={styles.logoSection}>
        <Text style={styles.appName}>Pixora</Text>
      </View>

      {/* İçerik */}
      <View style={styles.content}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>✦ Photo Discovery App</Text>
        </View>

        <Text style={styles.title}>
          Explore{"\n"}
          <Text style={styles.titleAccent}>the World with a</Text>
          {"\n"}single frame.
        </Text>

        <Text style={styles.subtitle}>
          Browse millions of high-quality photos, create collections, and get
          inspired.
        </Text>

        <View style={styles.featureList}>
          {[
            "Category flow special for you",
            "Collections & Favorites",
            "High resolution download",
          ].map((text, i) => (
            <View key={i} style={styles.featureItem}>
              <View style={styles.featureDot} />
              <Text style={styles.featureText}>{text}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <CustomButton
          label="Start"
          onPress={() => navigation.navigate("CategoryPicker")}
        />

        <Text style={styles.footerNote}>
          Create your personal feed by selecting your areas of interest.
        </Text>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  // Dekoratif daireler
  bgCircle1: {
    position: "absolute",
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: Colors.teal400_15,
    top: -width * 0.3,
    right: -width * 0.2,
  },
  bgCircle2: {
    position: "absolute",
    width: width * 0.6,
    height: width * 0.6,
    borderRadius: width * 0.3,
    backgroundColor: Colors.teal400_15,
    bottom: height * 0.15,
    left: -width * 0.2,
  },

  appName: {
    color: Colors.neutral100,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginTop: 12,
  },

  // İçerik
  content: {
    flex: 1,
    justifyContent: "center",
    paddingBottom: 32,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: Colors.teal400_15,
    borderWidth: 1,
    borderColor: Colors.teal400,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginBottom: 24,
  },
  badgeText: {
    color: Colors.teal400,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  title: {
    color: Colors.neutral100,
    fontSize: 44,
    fontWeight: "800",
    lineHeight: 52,
    letterSpacing: -1,
    marginBottom: 20,
  },
  titleAccent: {
    color: Colors.teal400,
  },
  subtitle: {
    color: Colors.neutral300,
    fontSize: 16,
    lineHeight: 26,
    marginBottom: 36,
  },
  featureList: {
    gap: 12,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  featureDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.teal400,
  },
  featureText: {
    color: Colors.neutral200,
    fontSize: 15,
    fontWeight: "500",
  },

  // Footer
  footer: {
    paddingBottom: 12,
    gap: 14,
  },
  primaryBtn: {
    backgroundColor: Colors.teal400,
    borderRadius: 16,
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    shadowColor: Colors.teal400,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  primaryBtnText: {
    color: Colors.dark100,
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  footerNote: {
    color: Colors.neutral400,
    fontSize: 13,
    textAlign: "center",
  },
});
