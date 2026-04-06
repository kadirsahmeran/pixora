import { View, StyleSheet } from "react-native";
import { Colors } from "../../../constants/colors";
import CustomButton from "../../../components/CustomButton";

export default function CategoryFooter({
  isReady,
  loading,
  onPress,
  isEditing,
}) {
  return (
    <View style={styles.container}>
      <CustomButton
        label={isEditing ? "Update" : "Complete"}
        disabled={!isReady || loading}
        onPress={onPress}
        loading={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 28,
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.dark400,
    backgroundColor: Colors.dark100,
  },
});
