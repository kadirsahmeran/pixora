import { useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  RefreshControl,
} from "react-native";
import {
  User,
  Pencil,
  Lock,
  LogOut,
  Heart,
  FolderOpen,
  Download,
  ChevronRight,
} from "lucide-react-native";
import Toast from "react-native-toast-message";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import useProfileStats from "../../../hooks/useProfileStats";
import EditProfileSheet from "../components/EditProfileSheet";
import ChangePasswordSheet from "../components/ChangePasswordSheet";
import ScreenWrapper from "../../../components/ScreenWrapper";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { profile, signOut, fetchProfile, user } = useAuth();
  const { stats } = useProfileStats();

  const editSheetRef = useRef(null);
  const passwordSheetRef = useRef(null);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut();
    } catch {
      Toast.show({ type: "error", text1: "Sign out failed" });
    }
  }, [signOut]);

  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <ScreenWrapper edges={["left", "right"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={() => fetchProfile(user?.id)}
            tintColor={Colors.teal400}
            colors={[Colors.teal400]}
          />
        }
      >
        {/* ── Avatar + İsim ─────────────────────────────── */}
        <View style={[styles.hero, { paddingTop: insets.top + 24 }]}>
          {profile?.avatar_url ? (
            <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitial}>
                {profile?.username?.[0]?.toUpperCase() ?? "?"}
              </Text>
            </View>
          )}

          <Text style={styles.username}>@{profile?.username ?? "—"}</Text>
          {memberSince && (
            <Text style={styles.memberSince}>Member since {memberSince}</Text>
          )}
        </View>

        {/* ── İstatistikler ─────────────────────────────── */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Heart size={18} color={Colors.red400} strokeWidth={1.75} />
            <Text style={styles.statNumber}>{stats.favorites}</Text>
            <Text style={styles.statLabel}>Favorites</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <FolderOpen size={18} color={Colors.teal400} strokeWidth={1.75} />
            <Text style={styles.statNumber}>{stats.collections}</Text>
            <Text style={styles.statLabel}>Collections</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <Download size={18} color={Colors.blue400} strokeWidth={1.75} />
            <Text style={styles.statNumber}>{stats.downloads}</Text>
            <Text style={styles.statLabel}>Downloads</Text>
          </View>
        </View>

        {/* ── Ayarlar ───────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>

          <View style={styles.menuCard}>
            <MenuItem
              icon={
                <Pencil size={18} color={Colors.teal400} strokeWidth={1.75} />
              }
              iconBg={Colors.teal400_15}
              label="Edit Profile"
              onPress={() => editSheetRef.current?.expand()}
            />
            <View style={styles.menuDivider} />
            <MenuItem
              icon={
                <Lock size={18} color={Colors.blue400} strokeWidth={1.75} />
              }
              iconBg={Colors.blue100}
              label="Change Password"
              onPress={() => passwordSheetRef.current?.expand()}
            />
            <View style={styles.menuDivider} />
            <MenuItem
              icon={
                <LogOut size={18} color={Colors.red400} strokeWidth={1.75} />
              }
              iconBg={Colors.red100}
              label="Sign Out"
              labelStyle={{ color: Colors.red400 }}
              onPress={handleSignOut}
              showChevron={false}
            />
          </View>
        </View>
      </ScrollView>

      {/* ── Sheets ────────────────────────────────────── */}
      <EditProfileSheet
        bottomSheetRef={editSheetRef}
        onSuccess={() => fetchProfile(user?.id)}
      />
      <ChangePasswordSheet bottomSheetRef={passwordSheetRef} />
    </ScreenWrapper>
  );
}

// ── MenuItem bileşeni ─────────────────────────────────
function MenuItem({
  icon,
  iconBg,
  label,
  onPress,
  labelStyle,
  showChevron = true,
}) {
  return (
    <TouchableOpacity
      style={styles.menuItem}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.menuIcon, { backgroundColor: iconBg }]}>{icon}</View>
      <Text style={[styles.menuLabel, labelStyle]}>{label}</Text>
      {showChevron && (
        <ChevronRight size={16} color={Colors.neutral400} strokeWidth={1.75} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: 40,
  },

  // Hero
  hero: {
    alignItems: "center",
    paddingBottom: 32,
    gap: 8,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: Colors.teal400,
  },
  avatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.teal400_25,
    borderWidth: 3,
    borderColor: Colors.teal400,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    color: Colors.teal400,
    fontSize: 36,
    fontWeight: "800",
  },
  username: {
    color: Colors.neutral100,
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginTop: 4,
  },
  memberSince: {
    color: Colors.neutral400,
    fontSize: 13,
  },

  // Stats
  statsRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    backgroundColor: Colors.dark200,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark500,
    paddingVertical: 20,
    marginBottom: 24,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  statNumber: {
    color: Colors.neutral100,
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  statLabel: {
    color: Colors.neutral400,
    fontSize: 12,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.dark500,
    marginVertical: 4,
  },

  // Section
  section: {
    paddingHorizontal: 16,
    gap: 12,
  },
  sectionTitle: {
    color: Colors.neutral400,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  menuCard: {
    backgroundColor: Colors.dark200,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark500,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    flex: 1,
    color: Colors.neutral100,
    fontSize: 15,
    fontWeight: "600",
  },
  menuDivider: {
    height: 1,
    backgroundColor: Colors.dark400,
    marginLeft: 66,
  },
});
