import { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { ArrowLeft } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { useAuth } from "../../../context/AuthContext";
import { Colors } from "../../../constants/colors";
import ScreenWrapper from "../../../components/ScreenWrapper";
import CustomButton from "../../../components/CustomButton";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

export default function OTPVerifyScreen({ navigation, route }) {
  const { email, avatarUri } = route.params;
  const { verifyOtp, resendOtp, authLoading, uploadAvatar } = useAuth();

  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(""));
  const [countdown, setCountdown] = useState(RESEND_SECONDS);
  const [canResend, setCanResend] = useState(false);

  const inputRefs = useRef([]);

  // ── Geri sayım ────────────────────────────────────────────
  useEffect(() => {
    if (countdown <= 0) {
      setCanResend(true);
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // ── OTP değişimi ──────────────────────────────────────────
  const handleChange = useCallback(
    (text, index) => {
      // Yapıştırma: 6 haneli kod gelirse tüm kutulara dağıt
      if (text.length === OTP_LENGTH) {
        const pasted = text.replace(/\D/g, "").slice(0, OTP_LENGTH).split("");
        setDigits(pasted);
        inputRefs.current[OTP_LENGTH - 1]?.focus();
        handleVerify(pasted.join(""));
        return;
      }

      const cleaned = text.replace(/\D/g, "").slice(-1);
      const updated = [...digits];
      updated[index] = cleaned;
      setDigits(updated);

      // Sonraki kutuya geç
      if (cleaned && index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }

      // Tüm haneler doluysa otomatik doğrula
      if (updated.every((d) => d !== "") && cleaned) {
        handleVerify(updated.join(""));
      }
    },
    [digits],
  );

  // ── Backspace ─────────────────────────────────────────────
  const handleKeyPress = useCallback(
    (e, index) => {
      if (e.nativeEvent.key === "Backspace" && !digits[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    },
    [digits],
  );

  // ── Doğrula ───────────────────────────────────────────────
  const handleVerify = async (code) => {
    const otp = code ?? digits.join("");
    if (otp.length < OTP_LENGTH) return;

    const result = await verifyOtp(email, otp);

    if (result.success) {
      // KESİN ÇÖZÜM: Doğrulama başarılı oldu, profil satırı trigger ile oluştu.
      // Şimdi fotoğrafı yükleyebiliriz.
      if (avatarUri && result.data?.user) {
        const user = result.data.user;
        // Username'i route.params'dan alıyoruz
        const { username } = route.params;

        // Fotoğraf yükleme işlemini arka planda başlat
        // (Kullanıcıyı bekletmemek için await koymayabilirsin ama garanti olsun dersen koy)
        await uploadAvatar(user.id, username, avatarUri);
      }

      Toast.show({
        type: "success",
        text1: "Email verified!",
        text2: "Welcome 🎉",
      });
    } else {
      Toast.show({
        type: "error",
        text1: "Verification failed",
        text2: "The code is incorrect or has expired.",
      });
      setDigits(Array(OTP_LENGTH).fill(""));
      inputRefs.current[0]?.focus();
    }
  };

  // ── Yeniden gönder ────────────────────────────────────────
  const handleResend = async () => {
    if (!canResend) return;

    const result = await resendOtp(email);

    if (!result.success) {
      Toast.show({
        type: "error",
        text1: "Could not send",
        text2: "Please try again later.",
      });
      return;
    }

    setDigits(Array(OTP_LENGTH).fill(""));
    setCountdown(RESEND_SECONDS);
    setCanResend(false);
    inputRefs.current[0]?.focus();

    Toast.show({
      type: "success",
      text1: "Code sent",
      text2: `We sent a new code to the ${email} address.`,
    });
  };

  return (
    <ScreenWrapper edges={["top", "left", "right"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Geri butonu */}
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft size={22} color={Colors.teal400} strokeWidth={2} />
          </TouchableOpacity>

          {/* Başlık */}
          <Text style={styles.title}>Verify your email address.</Text>
          <Text style={styles.subtitle}>
            We sent a 6-digit verification code to{" "}
            <Text style={styles.emailHighlight}>{email}</Text>
          </Text>

          {/* OTP kutucukları */}
          <View style={styles.otpRow}>
            {digits.map((digit, i) => (
              <TextInput
                key={i}
                ref={(ref) => (inputRefs.current[i] = ref)}
                style={[styles.otpBox, digit && styles.otpBoxFilled]}
                value={digit}
                onChangeText={(text) => handleChange(text, i)}
                onKeyPress={(e) => handleKeyPress(e, i)}
                keyboardType="number-pad"
                maxLength={OTP_LENGTH}
                textAlign="center"
                selectTextOnFocus
                caretHidden
              />
            ))}
          </View>

          {/* Doğrula butonu */}
          <CustomButton
            label="Verify"
            disabled={authLoading || digits.some((d) => !d)}
            onPress={() => handleVerify()}
            loading={authLoading}
          />

          {/* Yeniden gönder */}
          <View style={styles.resendBox}>
            <Text style={styles.resendLabel}>Didn't receive the code? </Text>
            <CustomButton
              size="sm"
              label={canResend ? "Resend" : `Resend(${countdown}s)`}
              disabled={!canResend}
              onPress={handleResend}
              variant="secondary"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    justifyContent: "center",
  },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 30,
  },

  // Geri
  backBtn: {
    position: "absolute",
    top: 16,
    left: 2,
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.dark300,
    alignItems: "center",
    justifyContent: "center",
  },

  // Başlık
  title: {
    color: Colors.neutral100,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  subtitle: {
    color: Colors.neutral300,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 36,
  },
  emailHighlight: {
    color: Colors.teal400,
    fontWeight: "600",
  },

  // OTP
  otpRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 28,
  },
  otpBox: {
    flex: 1,
    height: 58,
    borderRadius: 14,
    backgroundColor: Colors.dark200,
    borderWidth: 1.5,
    borderColor: Colors.dark500,
    color: Colors.neutral100,
    fontSize: 22,
    fontWeight: "700",
  },
  otpBoxFilled: {
    borderColor: Colors.teal400,
    backgroundColor: Colors.teal400_15,
    shadowColor: Colors.teal400,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },

  // Buton
  submitBtn: {
    backgroundColor: Colors.teal400,
    borderRadius: 14,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.teal400,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
    marginBottom: 20,
  },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: {
    color: Colors.dark100,
    fontSize: 16,
    fontWeight: "700",
  },

  // Yeniden gönder
  resendBox: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark300,
    borderRadius: 12,
    height: 52,
    borderWidth: 1,
    borderColor: Colors.dark500,
    marginTop: 12,
  },
  resendLabel: {
    color: Colors.neutral300,
    fontSize: 14,
  },
  resendLink: {
    color: Colors.teal400,
    fontSize: 14,
    fontWeight: "700",
  },
  resendDisabled: {
    color: Colors.neutral400,
  },
});
