import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from "react-native";
import { Colors } from "../constants/colors";

export default function CustomButton({
  label,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  icon,
  fullWidth = true,
  style,
}) {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      style={[
        styles.base,
        styles[`variant_${variant}`],
        styles[`size_${size}`],
        isDisabled && styles.disabled,
        !fullWidth && styles.autoWidth,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.82}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={
            variant === "secondary" || variant === "ghost"
              ? Colors.neutral300
              : Colors.dark100
          }
        />
      ) : (
        <View style={styles.inner}>
          <Text
            style={[
              styles.label,
              styles[`label_${variant}`],
              styles[`labelSize_${size}`],
            ]}
          >
            {label}
          </Text>
          {icon && <View style={styles.iconWrap}>{icon}</View>}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  autoWidth: {
    alignSelf: "flex-start",
  },
  disabled: {
    opacity: 0.5,
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconWrap: {
    alignItems: "center",
    justifyContent: "center",
  },

  // ── Variant ───────────────────────────────────────────
  variant_primary: {
    backgroundColor: Colors.teal400,
    shadowColor: Colors.teal400,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
  },
  variant_secondary: {
    backgroundColor: Colors.dark300,
    borderWidth: 1,
    borderColor: Colors.dark500,
  },
  variant_danger: {
    backgroundColor: Colors.red400,
    shadowColor: Colors.red400,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  variant_ghost: {
    backgroundColor: Colors.transparent,
    borderWidth: 1,
    borderColor: Colors.dark500,
  },

  // ── Size ──────────────────────────────────────────────
  size_sm: { height: 40, paddingHorizontal: 16, borderRadius: 10 },
  size_md: { height: 52, paddingHorizontal: 20 },
  size_lg: { height: 56, paddingHorizontal: 24, borderRadius: 16 },

  // ── Label renkleri ────────────────────────────────────
  label: {
    fontWeight: "700",
    letterSpacing: 0.1,
  },
  label_primary: { color: Colors.dark100 },
  label_secondary: { color: Colors.neutral300 },
  label_danger: { color: Colors.neutral100 },
  label_ghost: { color: Colors.neutral300 },

  // ── Label boyutları ───────────────────────────────────
  labelSize_sm: { fontSize: 13 },
  labelSize_md: { fontSize: 16 },
  labelSize_lg: { fontSize: 18 },
});
