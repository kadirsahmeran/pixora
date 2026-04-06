import { useRef } from "react";
import { View, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { Search, X } from "lucide-react-native";
import { Colors } from "../constants/colors";

export default function SearchInput({
  value,
  onChangeText,
  onSubmit,
  onClear,
}) {
  const inputRef = useRef(null);

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        {/* Arama ikonu */}
        <Search size={18} color={Colors.neutral400} strokeWidth={1.75} />

        {/* Input */}
        <TextInput
          ref={inputRef}
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          placeholder="Search photos, places, people..."
          placeholderTextColor={Colors.neutral400}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
        />

        {/* Temizle butonu */}
        {value.length > 0 && (
          <TouchableOpacity
            onPress={() => {
              onClear();
              inputRef.current?.focus();
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <X size={16} color={Colors.neutral400} strokeWidth={2} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    backgroundColor: Colors.dark100,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark150,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.dark300,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 10,
  },
  input: {
    flex: 1,
    color: Colors.neutral100,
    fontSize: 15,
    padding: 0,
  },
});
