import { Trash2 } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";

import CustomButton from "./CustomButton";
import { Colors } from "../constants/colors";

import BaseBottomSheet from "./BaseBottomSheet";

export default function RemoveSheet({
  title,
  subtitle,
  bottomSheetRef,
  onConfirm,
  isRemoving,
}) {
  const handleCancel = () => bottomSheetRef.current?.close();
  return (
    <BaseBottomSheet
      snapPoints={["43%"]}
      ref={bottomSheetRef}
      onClose={handleCancel}
    >
      <View style={styles.content}>
        <View style={styles.iconBox}>
          <Trash2 size={28} color={Colors.red400} strokeWidth={1.75} />
        </View>
        {/* Metinler */}
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>
          {subtitle}
          {"\n"}
          This action cannot be undone.
        </Text>
        <View style={styles.buttons}>
          <CustomButton
            style={{ flex: 1 }}
            label="Cancel"
            variant="secondary"
            onPress={handleCancel}
          />
          <CustomButton
            label="Remove"
            icon={
              <Trash2 size={16} color={Colors.neutral100} strokeWidth={2} />
            }
            disabled={isRemoving}
            onPress={onConfirm}
            variant="danger"
            loading={isRemoving}
            style={{ flex: 1 }}
          />
        </View>
      </View>
    </BaseBottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 12,
  },
  iconBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: Colors.red100,
    borderWidth: 1.5,
    borderColor: "rgba(248, 81, 73, 0.3)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  title: {
    color: Colors.neutral100,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  subtitle: {
    color: Colors.neutral300,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },
  buttons: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
    marginTop: 4,
  },
});
