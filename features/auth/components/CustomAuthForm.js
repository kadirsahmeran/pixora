import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Platform,
  View,
  Text,
} from "react-native";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { Colors } from "../../../constants/colors";
import AuthLogo from "./AuthLogo";

export default function AuthForm({ children, mode = "login" }) {
  const subText = mode === "login" ? "Welcome back" : "Create Account";
  const title = mode === "login" ? "Login" : "Sign Up";
  return (
    <ScreenWrapper>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AuthLogo subText={subText} />
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{title}</Text>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 30,
  },
  card: {
    backgroundColor: Colors.dark200,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.dark500,
  },
  cardTitle: {
    color: Colors.neutral100,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 24,
    letterSpacing: -0.3,
  },
});
