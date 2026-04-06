import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

// ── Context ────────────────────────────────────────────────
const AuthContext = createContext(null);

// ── Provider ───────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true); // ilk yükleme
  const [profileLoading, setProfileLoading] = useState(false); // profil fetch
  const [authLoading, setAuthLoading] = useState(false); // işlem sırasında
  const [error, setError] = useState(null);
  const [onboardingDone, setOnboardingDone] = useState(false);

  // ── İlk açılışta session kontrolü ────────────────────────
  useEffect(() => {
    // Mevcut session'ı al
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Session değişikliklerini dinle (login, logout, token refresh)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
        setOnboardingDone(false);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // ── Profil çek ───────────────────────────────────────────
  // Profil tablosundan kullanıcı verisini çeker.
  // selected_categories boş ise onboarding henüz yapılmamış demektir.
  const fetchProfile = async (userId) => {
    setProfileLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (data) {
      setProfile(data);
      // Kategori seçilmişse onboarding tamamlanmış kabul edilir
      const isDone =
        Array.isArray(data.selected_categories) &&
        data.selected_categories.length > 0;
      setOnboardingDone(isDone);
    }

    setProfileLoading(false);
    setLoading(false);
  };

  // ── signIn ───────────────────────────────────────────────
  const signIn = async (email, password) => {
    setAuthLoading(true);
    setError(null);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    setAuthLoading(false);

    if (error) {
      setError("E-posta veya şifre hatalı.");
      return { success: false, error };
    }

    return { success: true, data };
  };

  // ── signUp ───────────────────────────────────────────────
  // Kayıt olur, OTP doğrulaması beklenir.
  // Avatar OTP doğrulandıktan sonra yüklenir.
  const signUp = async (email, password, username) => {
    setAuthLoading(true);
    setError(null);

    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: { username: username.trim().toLowerCase() },
      },
    });

    setAuthLoading(false);

    if (error) {
      if (error.message.includes("already registered")) {
        setError("Bu e-posta zaten kayıtlı.");
      } else {
        setError(error.message);
      }
      return { success: false, error };
    }

    return { success: true, data };
  };

  // ── uploadAvatar ─────────────────────────────────────────
  // OTP doğrulandıktan sonra çağrılır.
  const uploadAvatar = async (userId, username, avatarUri) => {
    try {
      const ext = avatarUri.split(".").pop()?.split("?")[0] ?? "jpg";
      const filePath = `${userId}/${username}_${Date.now()}.${ext}`;
      const mimeType = `image/${ext === "jpg" ? "jpeg" : ext}`;

      // React Native'de en güvenilir upload yöntemi: FormData
      const formData = new FormData();
      formData.append("file", {
        uri: avatarUri,
        name: filePath.split("/").pop(),
        type: mimeType,
      });

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, formData, {
          contentType: mimeType,
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      const avatarUrl = urlData?.publicUrl ?? null;

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: avatarUrl })
        .eq("id", userId);

      if (updateError) throw updateError;

      setProfile((prev) => ({ ...prev, avatar_url: avatarUrl }));
      return { success: true, avatarUrl };
    } catch (e) {
      console.error("[uploadAvatar] FAILED:", e?.message, e);
      return { success: false, error: e };
    }
  };

  // ── verifyOtp ────────────────────────────────────────────
  const verifyOtp = async (email, token) => {
    setAuthLoading(true);
    setError(null);

    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "signup",
    });

    setAuthLoading(false);

    if (error) {
      setError("Kod hatalı veya süresi dolmuş.");
      return { success: false, error };
    }

    return { success: true, data };
  };

  // ── resendOtp ────────────────────────────────────────────
  const resendOtp = async (email) => {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
    });

    if (error) return { success: false, error };
    return { success: true };
  };

  // ── signOut ──────────────────────────────────────────────
  const signOut = async () => {
    setAuthLoading(true);
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
    setOnboardingDone(false);
    setAuthLoading(false);
  };

  // ── completeOnboarding ───────────────────────────────────
  // Onboarding ekranında kategori seçimi tamamlanınca çağrılır.
  // Seçilen kategorileri profile tablosuna yazar ve flag'i günceller.
  const completeOnboarding = async (categories) => {
    if (!user) return { success: false };

    const { error } = await supabase
      .from("profiles")
      .update({ selected_categories: categories })
      .eq("id", user.id);

    if (error) return { success: false, error };

    // Local state'i de güncelle, tekrar fetch'e gerek kalmasın
    setProfile((prev) => ({ ...prev, selected_categories: categories }));
    setOnboardingDone(true);

    return { success: true };
  };

  // ── updateProfile ────────────────────────────────────────
  // Profil sayfasından username veya avatar güncellemesi için.
  const updateProfile = async (updates) => {
    if (!user) return { success: false };

    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", user.id)
      .select()
      .single();

    if (error) return { success: false, error };

    setProfile(data);
    return { success: true, data };
  };

  // ── clearError ───────────────────────────────────────────
  const clearError = () => setError(null);

  // ── Context value ────────────────────────────────────────
  const value = {
    // State
    session,
    user,
    profile,
    loading,
    profileLoading,
    authLoading,
    error,
    onboardingDone,

    // Auth işlemleri
    signIn,
    signUp,
    verifyOtp,
    resendOtp,
    signOut,

    // Profil işlemleri
    completeOnboarding,
    updateProfile,
    fetchProfile,

    // Yardımcı
    clearError,
    uploadAvatar,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ── useAuth hook ──────────────────────────────────────────
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth, AuthProvider içinde kullanılmalıdır.");
  }
  return context;
}
