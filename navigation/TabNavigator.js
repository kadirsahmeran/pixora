import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, Text, StyleSheet } from "react-native";
import { Home, Search, FolderOpen, User } from "lucide-react-native";
import { Colors } from "../constants/colors";

import HomeScreen from "../features/home/screens/HomeScreen";
import SearchScreen from "../features/search/screens/SearchScreen";
import CollectionsScreen from "../features/collections/screens/CollectionsScreen";
import ProfileScreen from "../features/profile/screens/ProfileScreen";

const Tab = createBottomTabNavigator();

// ── Tab ikon bileşeni ──────────────────────────────────────
function TabIcon({ Icon, label, focused }) {
  return (
    <View style={styles.iconWrapper}>
      <Icon
        size={22}
        color={focused ? Colors.teal400 : Colors.neutral400}
        strokeWidth={focused ? 2.5 : 1.75}
      />
      <Text style={[styles.label, focused && styles.labelFocused]}>
        {label}
      </Text>
    </View>
  );
}

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
        tabBarItemStyle: styles.tabBarItem,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon Icon={Home} label="Explore" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon Icon={Search} label="Search" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Collections"
        component={CollectionsScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon Icon={FolderOpen} label="Collections" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon Icon={User} label="Profile" focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.dark150,
    borderTopWidth: 1,
    borderTopColor: Colors.dark200,
    height: 120,
    paddingBottom: 8,
    paddingTop: 12,
  },
  tabBarItem: {
    paddingHorizontal: 0,
  },
  iconWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    minWidth: 64,
  },
  label: {
    fontSize: 10,
    color: Colors.neutral400,
    fontWeight: "500",
  },
  labelFocused: {
    color: Colors.teal400,
    fontWeight: "700",
  },
});
