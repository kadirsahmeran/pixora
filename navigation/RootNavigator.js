import { NavigationContainer, DarkTheme } from "@react-navigation/native";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { useAuth } from "../context/AuthContext";
import { Colors } from "../constants/colors";
import AuthStack from "./AuthStack";
import OnboardingStack from "./OnboardingStack";
import DrawerNavigator from "./DrawerNavigator";
import PhotoDetailScreen from "../features/photoDetail/screens/PhotoDetailScreen";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import CollectionDetailScreen from "../features/collections/screens/CollectionDetailScreen";
const Stack = createNativeStackNavigator();

const AppTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: Colors.dark100,
    card: Colors.dark200,
    border: Colors.dark500,
    text: Colors.neutral100,
    notification: Colors.teal400,
  },
};

export default function RootNavigator() {
  const { session, loading, profileLoading, onboardingDone } = useAuth();

  // ── Uygulama ilk açılırken session kontrol ediliyor ───────
  if (loading || profileLoading) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color={Colors.teal400} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={AppTheme}>
      <View style={{ flex: 1, backgroundColor: Colors.dark100 }}>
        {/* Session yoksa → Auth akışı */}
        {!session && <AuthStack />}

        {/* Session var, onboarding bitmemiş → Onboarding */}
        {session && !onboardingDone && <OnboardingStack />}

        {/* Session var, onboarding bitti → Ana uygulama */}
        {session && onboardingDone && (
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {/* Ana uygulama */}
            <Stack.Screen name="Main" component={DrawerNavigator} />

            {/* Modal ekranlar — tab bar olmadan, tam ekran açılır */}
            <Stack.Screen
              name="PhotoDetail"
              component={PhotoDetailScreen}
              options={{ animation: "slide_from_bottom" }}
            />
            <Stack.Screen
              name="CollectionDetail"
              component={CollectionDetailScreen}
              options={{ animation: "slide_from_right" }}
            />
          </Stack.Navigator>
        )}
      </View>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: Colors.dark100,
    alignItems: "center",
    justifyContent: "center",
  },
});
// şuan uygulama içerisinde download işlemi gerçekleştirilemiyor. buna bakıcaz.
