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
} from "@gorhom/bottom-sheet";
import { useForm, Controller } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { supabase } from "../../../lib/supabase";
import { Colors } from "../../../constants/colors";
import Input from "../../../components/Input";

export default function ChangePasswordSheet({ bottomSheetRef }) {
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const newPasswordValue = watch("newPassword");

  const handleClose = () => {
    reset();
    setShowNew(false);
    setShowConfirm(false);
    bottomSheetRef.current?.close();
    Keyboard.dismiss();
  };
  const handleSheetChange = useCallback(
    (index) => {
      if (index === -1) {
        reset(); // Formu sıfırlar (hatalar dahil)
        setShowNew(false);
        setShowConfirm(false);
        Keyboard.dismiss();
      }
    },
    [reset],
  );

  const onSubmit = async ({ newPassword }) => {
    setLoading(true);
    Keyboard.dismiss();
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) throw error;
      Toast.show({ type: "success", text1: "Password updated" });
      reset();
      bottomSheetRef.current?.close();
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Something went wrong",
        text2: e?.message,
      });
    } finally {
      setLoading(false);
    }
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
      snapPoints={["55%"]}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      backgroundStyle={styles.sheetBg}
      handleIndicatorStyle={styles.handle}
      onChange={handleSheetChange}
    >
      <BottomSheetView style={styles.content}>
        <Text style={styles.title}>Change Password</Text>
        <Text style={styles.subtitle}>
          Enter a new password for your account.
        </Text>

        {/* New Password */}
        <Controller
          control={control}
          name="newPassword"
          rules={{
            required: "Password is required",
            minLength: { value: 6, message: "At least 6 characters" },
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="New Password"
              error={errors.newPassword?.message}
              isBottomSheet={true}
              textInputConfig={{
                value,
                onChangeText: onChange,
                onBlur,
                placeholder: "Min. 6 characters",
                secureTextEntry: !showNew,
                autoCapitalize: "none",
                rightIcon: (
                  <TouchableOpacity
                    onPress={() => setShowNew((v) => !v)}
                    hitSlop={8}
                  >
                    {showNew ? (
                      <EyeOff
                        size={18}
                        color={Colors.neutral400}
                        strokeWidth={1.75}
                      />
                    ) : (
                      <Eye
                        size={18}
                        color={Colors.neutral400}
                        strokeWidth={1.75}
                      />
                    )}
                  </TouchableOpacity>
                ),
              }}
            />
          )}
        />

        {/* Confirm Password */}
        <Controller
          control={control}
          name="confirmPassword"
          rules={{
            required: "Please confirm your password",
            validate: (value) =>
              value === newPasswordValue || "Passwords do not match",
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Confirm Password"
              error={errors.confirmPassword?.message}
              isBottomSheet={true}
              textInputConfig={{
                value,
                onChangeText: onChange,
                onBlur,
                placeholder: "Repeat new password",
                secureTextEntry: !showConfirm,
                autoCapitalize: "none",
                returnKeyType: "done",
                onSubmitEditing: handleSubmit(onSubmit),
                rightIcon: (
                  <TouchableOpacity
                    onPress={() => setShowConfirm((v) => !v)}
                    hitSlop={8}
                  >
                    {showConfirm ? (
                      <EyeOff
                        size={18}
                        color={Colors.neutral400}
                        strokeWidth={1.75}
                      />
                    ) : (
                      <Eye
                        size={18}
                        color={Colors.neutral400}
                        strokeWidth={1.75}
                      />
                    )}
                  </TouchableOpacity>
                ),
              }}
            />
          )}
        />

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
            style={[styles.saveBtn, loading && styles.btnDisabled]}
            onPress={handleSubmit(onSubmit)}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator size="small" color={Colors.dark100} />
            ) : (
              <Text style={styles.saveBtnText}>Update</Text>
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
  handle: { backgroundColor: Colors.dark500, width: 36 },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 4,
  },
  title: {
    color: Colors.neutral100,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  subtitle: {
    color: Colors.neutral300,
    fontSize: 14,
    marginBottom: 8,
  },

  // Butonlar
  buttons: { flexDirection: "row", gap: 12, marginTop: 8 },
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
  cancelBtnText: { color: Colors.neutral300, fontSize: 15, fontWeight: "600" },
  saveBtn: {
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
  btnDisabled: { opacity: 0.5 },
  saveBtnText: { color: Colors.dark100, fontSize: 15, fontWeight: "700" },
});
