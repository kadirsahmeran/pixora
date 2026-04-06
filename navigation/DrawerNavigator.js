import { createDrawerNavigator } from "@react-navigation/drawer";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Home,
  Heart,
  Download,
  Pencil,
  LogOut,
  User,
} from "lucide-react-native";
import { Colors } from "../constants/colors";
import { useAuth } from "../context/AuthContext";
import TabNavigator from "./TabNavigator";
import AppHeader from "../components/AppHeader";

import FavoritesScreen from "../features/favorites/screens/FavoritesScreen";
import DownloadsScreen from "../features/downloads/screens/DownloadsScreen";
import EditCategoriesScreen from "../features/onboarding/screens/CategoryPickerScreen";

const Drawer = createDrawerNavigator();

const MENU_ITEMS = [
  { name: "MainTabs", label: "Home", Icon: Home },
  { name: "Favorites", label: "Favorites", Icon: Heart },
  { name: "Downloads", label: "Downloads", Icon: Download },
  { name: "EditCategories", label: "Edit Categories", Icon: Pencil },
];

// ── Custom Drawer Content ──────────────────────────────────
function CustomDrawerContent({ navigation, state }) {
  const insets = useSafeAreaInsets();
  const { profile, signOut } = useAuth();
  const activeRouteName = state?.routeNames?.[state?.index] ?? "MainTabs";

  return (
    <View style={[styles.drawerContainer, { paddingTop: insets.top + 16 }]}>
      {/* Profile section */}
      <TouchableOpacity
        onPress={() => navigation.navigate("MainTabs", { screen: "Profile" })}
        activeOpacity={0.7}
      >
        <View style={styles.profileSection}>
          <View style={styles.avatarBox}>
            {profile?.avatar_url ? (
              <Image
                source={{ uri: profile.avatar_url }}
                style={styles.avatar}
              />
            ) : (
              <User size={24} color={Colors.teal400} strokeWidth={1.5} />
            )}
          </View>
          <View>
            <Text style={styles.username}>@{profile?.username ?? "user"}</Text>
            <Text style={styles.profileSub}>View profile</Text>
          </View>
        </View>
      </TouchableOpacity>

      <View style={styles.divider} />

      {/* Menu items */}
      <View style={styles.menuList}>
        {MENU_ITEMS.map(({ name, label, Icon }) => {
          const isActive = activeRouteName === name;
          return (
            <TouchableOpacity
              key={name}
              style={[styles.menuItem, isActive && styles.menuItemActive]}
              onPress={() =>
                navigation.navigate(
                  name,
                  name === "EditCategories" ? { isEditing: true } : undefined,
                )
              }
              activeOpacity={0.7}
            >
              <Icon
                size={20}
                color={isActive ? Colors.teal400 : Colors.neutral300}
                strokeWidth={isActive ? 2.5 : 1.75}
              />
              <Text
                style={[styles.menuLabel, isActive && styles.menuLabelActive]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Sign out */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.divider} />
        <TouchableOpacity
          style={styles.menuItem}
          onPress={signOut}
          activeOpacity={0.7}
        >
          <LogOut size={20} color={Colors.red400} strokeWidth={1.75} />
          <Text style={[styles.menuLabel, styles.signOutLabel]}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ── DrawerNavigator ────────────────────────────────────────
export default function DrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        // AppHeader tüm drawer ekranlarına uygulanır
        header: () => <AppHeader />,
        headerShown: true,
        drawerType: "front",
        drawerStyle: styles.drawer,
        overlayColor: Colors.dark100_85,
        swipeEdgeWidth: 40,
      }}
    >
      <Drawer.Screen name="MainTabs" component={TabNavigator} />
      <Drawer.Screen name="Favorites" component={FavoritesScreen} />
      <Drawer.Screen name="Downloads" component={DownloadsScreen} />
      <Drawer.Screen name="EditCategories" component={EditCategoriesScreen} />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  drawer: {
    backgroundColor: Colors.dark150,
    width: 280,
  },
  drawerContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 16,
  },
  avatarBox: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.teal400_15,
    borderWidth: 1.5,
    borderColor: Colors.teal400,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatar: { width: 52, height: 52 },
  username: {
    color: Colors.neutral100,
    fontSize: 16,
    fontWeight: "700",
  },
  profileSub: {
    color: Colors.teal400,
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.dark500,
    marginVertical: 12,
  },
  menuList: { flex: 1, gap: 4 },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  menuItemActive: {
    backgroundColor: Colors.teal400_15,
  },
  menuLabel: {
    color: Colors.neutral100,
    fontSize: 15,
    fontWeight: "500",
  },
  menuLabelActive: {
    color: Colors.teal400,
    fontWeight: "700",
  },
  signOutLabel: { color: Colors.red400 },
  footer: { marginTop: "auto" },
});
