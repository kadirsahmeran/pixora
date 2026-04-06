import { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { Mail, Lock, Eye, EyeOff } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { useAuth } from "../../../context/AuthContext";
import { Colors } from "../../../constants/colors";
import Input from "../../../components/Input";
import CustomAuthForm from "../components/CustomAuthForm";

import AuthRedirect from "../components/AuthRedirect";
import CustomButton from "../../../components/CustomButton";

export default function LoginScreen({ navigation }) {
  const { signIn, authLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { email: "", password: "" },
  });

  // ── Submit ─────────────────────────────────────────────────
  const onSubmit = async ({ email, password }) => {
    const result = await signIn(email, password);

    if (!result.success) {
      Toast.show({
        type: "error",
        text1: "Login failed",
        text2: "The email address or password is incorrect.",
      });
    }
  };

  return (
    <CustomAuthForm>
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
              editable: !authLoading,
              onChangeText: onChange,
              onBlur,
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
              placeholder: "••••••••",
              secureTextEntry: !showPassword,
              autoCapitalize: "none",
              value,
              onChangeText: onChange,
              onBlur,
              editable: !authLoading,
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

      <TouchableOpacity
        style={styles.forgotBtn}
        onPress={() => navigation.navigate("ForgotPassword")}
      >
        <Text style={styles.forgotText}>Forgot password</Text>
      </TouchableOpacity>

      {/* Giriş butonu */}
      <CustomButton
        label="Login"
        disabled={authLoading}
        onPress={handleSubmit(onSubmit)}
        loading={authLoading}
      />

      <AuthRedirect
        text="Don't you have an account?"
        linkText="Sign Up"
        onPress={() => navigation.navigate("Register")}
      />
    </CustomAuthForm>
  );
}

const styles = StyleSheet.create({
  forgotBtn: {
    alignSelf: "flex-end",
    marginTop: -8,
    marginBottom: 20,
  },
  forgotText: {
    color: Colors.teal400,
    fontSize: 13,
    fontWeight: "500",
  },
});
