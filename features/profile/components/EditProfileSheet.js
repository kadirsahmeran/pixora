import { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Keyboard,
} from "react-native";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { useForm, Controller } from "react-hook-form";
import { Camera } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import Toast from "react-native-toast-message";
import { Colors } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import Input from "../../../components/Input";

export default function EditProfileSheet({ bottomSheetRef, onSuccess }) {
  const { profile, updateProfile, uploadAvatar, user } = useAuth();
  const [avatarUri, setAvatarUri] = useState(null);
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: { username: profile?.username ?? "" },
  });

  const handleOpen = useCallback(() => {
    reset({ username: profile?.username ?? "" });
    setAvatarUri(null);
  }, [profile, reset]);

  const handleClose = () => {
    reset({ username: profile?.username ?? "" });
    setAvatarUri(null);
    Keyboard.dismiss();
    bottomSheetRef.current?.close();
  };

  const pickAvatar = async () => {
    const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!granted) {
      Toast.show({ type: "info", text1: "Permission required" });
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) setAvatarUri(result.assets[0].uri);
  };

  const onSubmit = async ({ username }) => {
    setLoading(true);
    Keyboard.dismiss();
    try {
      if (avatarUri) {
        await uploadAvatar(user.id, username.trim(), avatarUri);
      }
      if (username.trim() !== profile?.username) {
        const { success } = await updateProfile({ username: username.trim() });
        if (!success) throw new Error("Username update failed");
      }
      Toast.show({ type: "success", text1: "Profile updated" });
      bottomSheetRef.current?.close();
      onSuccess?.();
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

  const avatarSource = avatarUri
    ? { uri: avatarUri }
    : profile?.avatar_url
      ? { uri: profile.avatar_url }
      : null;

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={["55%"]}
      enablePanDownToClose
      onAnimate={(from) => {
        if (from === -1) handleOpen();
      }}
      backdropComponent={renderBackdrop}
      backgroundStyle={styles.sheetBg}
      handleIndicatorStyle={styles.handle}
    >
      <BottomSheetView style={styles.content}>
        <Text style={styles.title}>Edit Profile</Text>

        {/* Avatar */}
        <TouchableOpacity
          style={styles.avatarBox}
          onPress={pickAvatar}
          activeOpacity={0.8}
        >
          {avatarSource ? (
            <Image source={avatarSource} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitial}>
                {profile?.username?.[0]?.toUpperCase() ?? "?"}
              </Text>
            </View>
          )}
          <View style={styles.cameraBtn}>
            <Camera size={14} color={Colors.dark100} strokeWidth={2} />
          </View>
        </TouchableOpacity>

        {/* Username */}
        <Controller
          control={control}
          name="username"
          rules={{
            required: "Username is required",
            minLength: { value: 3, message: "At least 3 characters" },
            maxLength: { value: 8, message: "At most 8 characters" },
            pattern: {
              value: /^[a-zA-Z0-9_]+$/,
              message: "Only letters, numbers and _",
            },
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Username"
              error={errors.username?.message}
              isBottomSheet={true}
              textInputConfig={{
                value,
                onChangeText: onChange,
                onBlur,
                placeholder: "username",
                autoCapitalize: "none",
                maxLength: 8,
                returnKeyType: "done",
                onSubmitEditing: handleSubmit(onSubmit),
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
              <Text style={styles.saveBtnText}>Save</Text>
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
    gap: 16,
  },
  title: {
    color: Colors.neutral100,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },

  // Avatar
  avatarBox: { alignSelf: "center", position: "relative", marginBottom: 4 },
  avatar: { width: 80, height: 80, borderRadius: 40 },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.teal400_25,
    borderWidth: 2,
    borderColor: Colors.teal400,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: { color: Colors.teal400, fontSize: 28, fontWeight: "800" },
  cameraBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.teal400,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.dark200,
  },

  // Butonlar
  buttons: { flexDirection: "row", gap: 12 },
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
