import { View, Text, StyleSheet } from "react-native";
import { CheckCircle, XCircle, Info } from "lucide-react-native";
import { Colors } from "../constants/colors";

// ── Tek toast bileşeni ─────────────────────────────────────
function ToastBase({ icon: Icon, iconColor, borderColor, title, message }) {
  return (
    <View style={[styles.container, { borderLeftColor: borderColor }]}>
      <View style={styles.iconWrapper}>
        <Icon size={22} color={iconColor} strokeWidth={2} />
      </View>
      <View style={styles.textWrapper}>
        {title ? <Text style={styles.title}>{title}</Text> : null}
        {message ? <Text style={styles.message}>{message}</Text> : null}
      </View>
    </View>
  );
}

// ── Toast tipleri ──────────────────────────────────────────
export const toastConfig = {
  success: ({ text1, text2 }) => (
    <ToastBase
      icon={CheckCircle}
      iconColor={Colors.teal400}
      borderColor={Colors.teal400}
      title={text1}
      message={text2}
    />
  ),

  error: ({ text1, text2 }) => (
    <ToastBase
      icon={XCircle}
      iconColor={Colors.red400}
      borderColor={Colors.red400}
      title={text1}
      message={text2}
    />
  ),

  info: ({ text1, text2 }) => (
    <ToastBase
      icon={Info}
      iconColor={Colors.blue400}
      borderColor={Colors.blue400}
      title={text1}
      message={text2}
    />
  ),
};

// ── Styles ─────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    width: "90%",
    backgroundColor: Colors.dark300,
    borderRadius: 14,
    borderLeftWidth: 4,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  iconWrapper: {
    flexShrink: 0,
  },
  textWrapper: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: Colors.neutral100,
    fontSize: 14,
    fontWeight: "700",
  },
  message: {
    color: Colors.neutral300,
    fontSize: 13,
    lineHeight: 18,
  },
});
