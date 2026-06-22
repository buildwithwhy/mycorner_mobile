import React, { Suspense, lazy } from 'react';
import { NavigationContainer, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, View, StyleSheet } from 'react-native';

import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import MyPlacesScreen from '../screens/MyPlacesScreen';
import CompareScreen from '../screens/CompareScreen';
import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import PaywallScreen from '../screens/PaywallScreen';
import PreferencesScreen from '../screens/PreferencesScreen';
import MatcherScreen from '../screens/MatcherScreen';
import { useAuth } from '../contexts/AuthContext';
import { useStatusComparison } from '../contexts/AppContext';
import ErrorBoundary from '../components/ErrorBoundary';
import { COLORS } from '../constants/theme';
import type { RootStackParamList, TabParamList } from './types';

// Lazy load heavy screens to reduce initial bundle parse time. The import thunks are reused
// by a post-boot preload (see AppNavigator) so tapping into these screens isn't a cold load.
const importMapScreen = () => import('../screens/MapScreen');
const importDetailScreen = () => import('../screens/DetailScreen');
const importDestinationsScreen = () => import('../screens/DestinationsScreen');
const importExploreScreen = () => import('../screens/ExploreScreen');
const MapScreen = lazy(importMapScreen);
const DetailScreen = lazy(importDetailScreen);
const DestinationsScreen = lazy(importDestinationsScreen);
const ExploreScreen = lazy(importExploreScreen);

// Warm the lazy screen modules shortly after launch so the first tap into Map/Detail/Explore
// renders immediately instead of showing the Suspense spinner.
export function preloadHeavyScreens() {
  importMapScreen();
  importDetailScreen();
  importExploreScreen();
  importDestinationsScreen();
}

// Loading fallback component
function ScreenLoader() {
  return (
    <View style={styles.loader}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );
}

// Wrapper for lazy-loaded screens with error boundary + suspense
function LazyMapScreen() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<ScreenLoader />}>
        <MapScreen />
      </Suspense>
    </ErrorBoundary>
  );
}

function LazyDetailScreen() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<ScreenLoader />}>
        <DetailScreen />
      </Suspense>
    </ErrorBoundary>
  );
}

function LazyDestinationsScreen() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<ScreenLoader />}>
        <DestinationsScreen />
      </Suspense>
    </ErrorBoundary>
  );
}

function LazyExploreScreen() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<ScreenLoader />}>
        <ExploreScreen />
      </Suspense>
    </ErrorBoundary>
  );
}

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function ProfileTabScreen() {
  const { session } = useAuth();
  return session ? <ProfileScreen /> : <LoginScreen />;
}

function TabNavigator() {
  const { comparison } = useStatusComparison();
  const compareCount = comparison.length;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Map') {
            iconName = focused ? 'map' : 'map-outline';
          } else if (route.name === 'MyPlaces') {
            iconName = focused ? 'bookmark' : 'bookmark-outline';
          } else if (route.name === 'Compare') {
            iconName = focused ? 'git-compare' : 'git-compare-outline';
          } else {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.gray400,
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Map" component={LazyMapScreen} />
      <Tab.Screen name="MyPlaces" component={MyPlacesScreen} options={{ title: 'My Places' }} />
      <Tab.Screen
        name="Compare"
        component={CompareScreen}
        options={{
          tabBarBadge: compareCount > 0 ? compareCount : undefined,
          tabBarBadgeStyle: { backgroundColor: COLORS.primary },
        }}
      />
      <Tab.Screen name="Profile" component={ProfileTabScreen} />
    </Tab.Navigator>
  );
}

// Deep linking configuration
const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['mycorner://'],
  config: {
    screens: {
      Main: {
        screens: {
          Home: 'home',
          Map: 'map',
          MyPlaces: 'places',
          Compare: 'compare',
          Profile: 'profile',
        },
      },
      Detail: 'neighborhood/:id',
      Explore: 'neighborhood/:id/explore',
      Destinations: 'destinations',
      Preferences: 'preferences',
      Paywall: 'paywall',
      Matcher: 'matcher',
    },
  },
};

export default function AppNavigator() {
  const { loading } = useAuth();

  // Preload heavy lazy screens after the home screen has settled.
  React.useEffect(() => {
    const t = setTimeout(preloadHeavyScreens, 1500);
    return () => clearTimeout(t);
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.gray50 }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Main" component={TabNavigator} />
        <Stack.Screen name="Detail" component={LazyDetailScreen} />
        <Stack.Screen name="Explore" component={LazyExploreScreen} />
        <Stack.Screen name="Destinations" component={LazyDestinationsScreen} />
        <Stack.Screen name="Preferences" component={PreferencesScreen} />
        <Stack.Screen name="Matcher" component={MatcherScreen} />

        {/* Modal-presented screens */}
        <Stack.Group screenOptions={{ presentation: 'modal' }}>
          <Stack.Screen name="Paywall" component={PaywallScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
        </Stack.Group>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.gray50,
  },
});
