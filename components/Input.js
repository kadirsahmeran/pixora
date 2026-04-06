import { useState } from "react";
import { StyleSheet, Text, TextInput, View, Animated } from "react-native";
import { Colors } from "../constants/colors";
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";

export default function Input({
  label,
  error,
  style,
  textInputConfig,
  isBottomSheet = false,
}) {
  const InputComponent = isBottomSheet ? BottomSheetTextInput : TextInput;
  const [isFocused, setIsFocused] = useState(false);

  const isDisabled = textInputConfig?.editable === false;

  const { leftIcon, rightIcon, onFocus, onBlur, ...restInputConfig } =
    textInputConfig || {};

  return (
    <View style={[styles.container, style]}>
      {/* Label */}
      {label && <Text style={styles.label}>{label}</Text>}

      {/* Input satırı */}
      <View style={styles.inputWrapper}>
        <View
          style={[
            styles.inputRow,
            isFocused && !error && styles.inputRowFocused,
            !!error && styles.inputRowError,
            isDisabled && styles.inputRowDisabled,
          ]}
        >
          {/* Sol ikon */}
          {leftIcon && <View style={styles.iconLeft}>{leftIcon}</View>}

          {/* TextInput */}
          <InputComponent
            {...restInputConfig}
            style={[
              styles.input,
              leftIcon && styles.inputWithLeftIcon,
              rightIcon && styles.inputWithRightIcon,
              restInputConfig?.multiline && styles.inputMultiline,
              isDisabled && styles.inputDisabled,
            ]}
            placeholderTextColor={Colors.neutral400}
            onFocus={() => {
              setIsFocused(true);
              onFocus?.();
            }}
            onBlur={() => {
              setIsFocused(false);
              onBlur?.();
            }}
          />

          {/* Sağ ikon */}
          {rightIcon && <View style={styles.iconRight}>{rightIcon}</View>}
        </View>
      </View>

      {/* Hata mesajı */}
      {!!error && (
        <Animated.Text style={styles.errorText}>{error}</Animated.Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: "100%",
  },

  // Label
  label: {
    fontSize: 12,
    color: Colors.neutral300,
    marginBottom: 8,
    marginLeft: 2,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },

  // Shadow wrapper
  inputWrapper: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 2,
  },

  // Input çerçevesi
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark200,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.dark500,
  },
  inputRowFocused: {
    borderColor: Colors.teal400,
  },
  inputRowError: {
    borderColor: Colors.red400,
    shadowColor: Colors.red400,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  inputRowDisabled: {
    opacity: 0.7,
  },

  // TextInput
  input: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 15,
    color: Colors.neutral100,
    backgroundColor: "transparent",
  },
  inputWithLeftIcon: {
    paddingLeft: 8,
  },
  inputWithRightIcon: {
    paddingRight: 8,
  },
  inputMultiline: {
    height: 120,
    textAlignVertical: "top",
    paddingTop: 12,
  },
  inputDisabled: {
    opacity: 0.6,
  },

  // İkonlar
  iconLeft: {
    paddingLeft: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  iconRight: {
    paddingRight: 14,
    justifyContent: "center",
    alignItems: "center",
  },

  // Hata
  errorText: {
    color: Colors.red400,
    fontSize: 12,
    marginTop: 6,
    marginLeft: 2,
    fontWeight: "500",
  },
});
