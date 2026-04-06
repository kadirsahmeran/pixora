import { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";
import { Colors } from "../../../constants/colors";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function CreateCollectionSheet({ bottomSheetRef, onCreate }) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!name.trim() || loading) return;
    setLoading(true);
    Keyboard.dismiss();
    try {
      await onCreate(name.trim());
      setName("");
      bottomSheetRef.current?.close();
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setName("");
    bottomSheetRef.current?.close();
    Keyboard.dismiss();
  };

  const renderBackdrop = useCallback(
    (props) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.6}
      />
    ),
    [],
  );

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={["40%"]}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      backgroundStyle={styles.sheetBg}
      handleIndicatorStyle={styles.handle}
    >
      <BottomSheetView style={styles.content}>
        {/* Başlık */}
        <Text style={styles.title}>New Collection</Text>
        <Text style={styles.subtitle}>Give your collection a name</Text>

        {/* Input */}
        <View style={styles.inputRow}>
          <BottomSheetTextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Travel, Architecture..."
            placeholderTextColor={Colors.neutral400}
            autoCapitalize="words"
            maxLength={40}
            returnKeyType="done"
            onSubmitEditing={handleCreate}
          />
          <Text style={styles.charCount}>{name.length}/40</Text>
        </View>

        {/* Butonlar */}
        <View style={styles.buttons}>
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={handleClose}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.createBtn,
              (!name.trim() || loading) && styles.createBtnDisabled,
            ]}
            onPress={handleCreate}
            disabled={!name.trim() || loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator size="small" color={Colors.dark100} />
            ) : (
              <Text style={styles.createBtnText}>Create</Text>
            )}
          </TouchableOpacity>
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetBg: {
    backgroundColor: Colors.dark200,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: Colors.dark500,
  },
  handle: {
    backgroundColor: Colors.dark500,
    width: 36,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 16,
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
    marginTop: -8,
  },
  inputRow: {
    backgroundColor: Colors.dark300,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.dark500,
    paddingHorizontal: 16,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    flex: 1,
    color: Colors.neutral100,
    fontSize: 15,
    paddingVertical: 12,
  },
  charCount: {
    color: Colors.neutral400,
    fontSize: 12,
  },
  buttons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    height: 50,
    borderRadius: 14,
    backgroundColor: Colors.dark300,
    borderWidth: 1,
    borderColor: Colors.dark500,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtnText: {
    color: Colors.neutral300,
    fontSize: 15,
    fontWeight: "600",
  },
  createBtn: {
    flex: 1,
    height: 50,
    borderRadius: 14,
    backgroundColor: Colors.teal400,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.teal400,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  createBtnDisabled: {
    opacity: 0.5,
  },
  createBtnText: {
    color: Colors.dark100,
    fontSize: 15,
    fontWeight: "700",
  },
});
