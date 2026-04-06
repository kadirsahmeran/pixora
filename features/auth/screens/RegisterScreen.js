import { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { Mail, Lock, Eye, EyeOff, User, Camera } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import Toast from "react-native-toast-message";
import { useAuth } from "../../../context/AuthContext";
import { Colors } from "../../../constants/colors";
import Input from "../../../components/Input";
import CustomAuthForm from "../components/CustomAuthForm";
import CustomButton from "../../../components/CustomButton";
import AuthRedirect from "../components/AuthRedirect";

export default function RegisterScreen({ navigation }) {
  const { signUp, authLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [avatarUri, setAvatarUri] = useState(null);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = watch("password");

  // ── Profil fotoğrafı seç ───────────────────────────────────
  const pickAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Toast.show({
        type: "info",
        text1: "Permission required",
        text2: "You must allow access to the gallery.",
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  // ── Submit ─────────────────────────────────────────────────
  const onSubmit = async ({ email, password, username }) => {
    const result = await signUp(email, password, username, avatarUri);

    if (!result.success) {
      const isAlreadyRegistered =
        result.error?.message?.includes("already registered") ||
        result.error?.message?.includes("User already registered");

      Toast.show({
        type: "error",
        text1: "Registration failed",
        text2: isAlreadyRegistered
          ? "This email address is already registered. Please try logging in."
          : "An error occurred. Please try again.",
      });
      return;
    }

    Toast.show({
      type: "success",
      text1: "Almost done!",
      text2: "We've sent a verification code to your email address.",
    });

    navigation.navigate("OTPVerify", { email, avatarUri, username });
  };

  return (
    <CustomAuthForm mode="register">
      <View style={styles.avatarSection}>
        <TouchableOpacity
          style={styles.avatarBtn}
          onPress={pickAvatar}
          activeOpacity={0.8}
        >
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
          ) : (
            <User size={32} color={Colors.neutral300} strokeWidth={1.5} />
          )}
          <View style={styles.cameraIcon}>
            <Camera size={14} color={Colors.dark100} strokeWidth={2} />
          </View>
        </TouchableOpacity>
        <Text style={styles.avatarHint}>
          Profil fotoğrafı <Text style={styles.avatarOptional}>(optional)</Text>
        </Text>
      </View>

      {/* Kullanıcı adı */}
      <Controller
        control={control}
        name="username"
        rules={{
          required: "Username is required.",
          minLength: {
            value: 3,
            message: "It must be at least 3 characters long.",
          },
          maxLength: {
            value: 8,
            message: "It can have a maximum of 8 characters.",
          },
          pattern: {
            value: /^[a-zA-Z0-9_]+$/,
            message: "Only letters, numbers, and underscores can be used.",
          },
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Username"
            error={errors.username?.message}
            textInputConfig={{
              placeholder: "3–8 characters",
              autoCapitalize: "none",
              maxLength: 8,
              value,
              editable: !authLoading,
              onChangeText: onChange,
              onBlur,
              leftIcon: (
                <User size={18} color={Colors.neutral300} strokeWidth={1.75} />
              ),
            }}
          />
        )}
      />

      {/* Email */}
      <Controller
        control={control}
        name="email"
        rules={{
          required: "Email is required.",
          pattern: {
            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: "Please enter a valid email address.",
          },
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Email"
            error={errors.email?.message}
            textInputConfig={{
              placeholder: "example@gmail.com",
              keyboardType: "email-address",
              autoCapitalize: "none",
              autoComplete: "email",
              value,
              onChangeText: onChange,
              onBlur,
              editable: !authLoading,
              leftIcon: (
                <Mail size={18} color={Colors.neutral300} strokeWidth={1.75} />
              ),
            }}
          />
        )}
      />

      {/* Şifre */}
      <Controller
        control={control}
        name="password"
        rules={{
          required: "Password is required.",
          minLength: {
            value: 6,
            message: "The password must be at least 6 characters long.",
          },
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Password"
            error={errors.password?.message}
            textInputConfig={{
              placeholder: "At least 6 characters",
              secureTextEntry: !showPassword,
              autoCapitalize: "none",
              value,
              editable: !authLoading,
              onChangeText: onChange,
              onBlur,
              leftIcon: (
                <Lock size={18} color={Colors.neutral300} strokeWidth={1.75} />
              ),
              rightIcon: (
                <TouchableOpacity onPress={() => setShowPassword((p) => !p)}>
                  {showPassword ? (
                    <EyeOff
                      size={18}
                      color={Colors.neutral300}
                      strokeWidth={1.75}
                    />
                  ) : (
                    <Eye
                      size={18}
                      color={Colors.neutral300}
                      strokeWidth={1.75}
                    />
                  )}
                </TouchableOpacity>
              ),
            }}
          />
        )}
      />

      {/* Şifre tekrar */}
      <Controller
        control={control}
        name="confirmPassword"
        rules={{
          required: "Password confirmation is required.",
          validate: (value) =>
            value === passwordValue || "The passwords don't match.",
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Confirm Password"
            error={errors.confirmPassword?.message}
            textInputConfig={{
              placeholder: "Reenter password",
              secureTextEntry: !showConfirm,
              autoCapitalize: "none",
              value,
              onChangeText: onChange,
              onBlur,
              editable: !authLoading,
              leftIcon: (
                <Lock size={18} color={Colors.neutral300} strokeWidth={1.75} />
              ),
              rightIcon: (
                <TouchableOpacity onPress={() => setShowConfirm((p) => !p)}>
                  {showConfirm ? (
                    <EyeOff
                      size={18}
                      color={Colors.neutral300}
                      strokeWidth={1.75}
                    />
                  ) : (
                    <Eye
                      size={18}
                      color={Colors.neutral300}
                      strokeWidth={1.75}
                    />
                  )}
                </TouchableOpacity>
              ),
            }}
          />
        )}
      />
      <CustomButton
        label="Sign Up"
        disabled={authLoading}
        onPress={handleSubmit(onSubmit)}
        loading={authLoading}
      />

      <AuthRedirect
        text="Do you already have an account?"
        linkText="Login"
        onPress={() => navigation.navigate("Login")}
      />
    </CustomAuthForm>
  );
}

const styles = StyleSheet.create({
  // Avatar
  avatarSection: {
    alignItems: "center",
    marginBottom: 24,
    gap: 10,
  },
  avatarBtn: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.dark300,
    borderWidth: 2,
    borderColor: Colors.dark500,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  avatarImage: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  cameraIcon: {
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
  avatarHint: {
    color: Colors.neutral300,
    fontSize: 13,
  },
  avatarOptional: {
    color: Colors.neutral400,
    fontSize: 12,
  },
});
