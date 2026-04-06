import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../constants/colors";

export default function ScreenWrapper({
  children,
  edges = ["top", "bottom", "left", "right"],
  style,
  withHorizontalPadding = true,
}) {
  return (
    <SafeAreaView
      style={[
        styles.base,
        withHorizontalPadding && styles.horizontalPadding,
        style,
      ]}
      edges={edges}
    >
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  base: {
    flex: 1,
    backgroundColor: Colors.dark100,
  },
  horizontalPadding: {
    paddingHorizontal: 20,
  },
});
