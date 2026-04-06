import { createNativeStackNavigator } from "@react-navigation/native-stack";
import WelcomeScreen from "../features/onboarding/screens/WelcomeScreen";
import CategoryPickerScreen from "../features/onboarding/screens/CategoryPickerScreen";
// welcome screen ve category picker screen'i oluştur..

const Stack = createNativeStackNavigator();

export default function OnboardingStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="CategoryPicker" component={CategoryPickerScreen} />
    </Stack.Navigator>
  );
}
