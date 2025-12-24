import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { View, Text } from 'react-native';
import Home from '../screens/Home';
import Settings from '../screens/Settings';
import HazardSettings from '../screens/HazardSettings';
import TripHistory from '../screens/TripHistory';
import TripDetails from '../screens/TripDetails';
import NotificationTypes from '../screens/NotificationTypes';
import FAQ from '../screens/FAQ';
import Contact from '../screens/Contact';
import Onboarding from '../screens/Onboarding';
import { useTheme } from '../context/ThemeContext';
import { tokens } from '../theme';

export type RootStackParamList = {
  Home: undefined;
  Settings: undefined;
  TripHistory: undefined;
  TripDetails: { tripId: string } | undefined;
  NotificationTypes: undefined;
  FAQ: undefined;
  Contact: undefined;
  Onboarding: undefined;
};
const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={Home} />
    </Stack.Navigator>
  );
}

function TripsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TripHistory" component={TripHistory} />
      <Stack.Screen name="TripDetails" component={TripDetails} />
    </Stack.Navigator>
  );
}

function HazardStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HazardSettings" component={HazardSettings} />
    </Stack.Navigator>
  );
}

function SettingsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Settings" component={Settings} />
      <Stack.Screen name="Onboarding" component={Onboarding} />
      <Stack.Screen name="HazardSettings" component={HazardSettings} />
      <Stack.Screen name="NotificationTypes" component={NotificationTypes} />
      <Stack.Screen name="FAQ" component={FAQ} />
      <Stack.Screen name="Contact" component={Contact} />
    </Stack.Navigator>
  );
}

export default function AppNavigation() {
  const { theme } = useTheme();

  const navTheme = theme === 'Dark' ? DarkTheme : DefaultTheme;

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarShowLabel: false,
          tabBarIcon: ({ color, size }) => {
            let name: React.ComponentProps<typeof Feather>['name'] = 'circle';
            let label = '';
            if (route.name === 'Home') {
              name = 'home';
              label = 'Home';
            }
            if (route.name === 'Trips') {
              name = 'list';
              label = 'History';
            }
            if (route.name === 'Hazard') {
              // Use shield-like icon for Control (matches Figma hazard icon)
              name = 'shield';
              label = 'Control';
            }
            if (route.name === 'Settings') {
              name = 'settings';
              label = 'Settings';
            }
            return (
              <View style={{ alignItems: 'center' }}>
                <Feather name={name} size={20} color={color} />
                <Text style={{ color, fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 2 }}>{label}</Text>
              </View>
            );
          },
          tabBarActiveTintColor: tokens(theme).primaryFrom,
          tabBarInactiveTintColor: '#888',
          tabBarStyle: { backgroundColor: tokens(theme).background },
        })}
      >
        <Tab.Screen name="Home" component={HomeStack} />
        <Tab.Screen name="Trips" component={TripsStack} options={{ title: 'History' }} />
        <Tab.Screen name="Hazard" component={HazardStack} options={{ title: 'Detect' }} />
        <Tab.Screen name="Settings" component={SettingsStack} options={{ unmountOnBlur: true }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
