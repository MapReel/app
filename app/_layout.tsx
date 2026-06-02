import { useCallback, useEffect } from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';

import { AuthProvider, useAuth } from '@/providers/AuthProvider';
import { colors } from '@/design/colors';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { session, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === 'auth';

    if (!session && !inAuthGroup) {
      router.replace('/auth');
    } else if (session && inAuthGroup) {
      router.replace('/');
    }
  }, [session, isLoading, segments]);

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="auth/index" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="trips/index" />
        <Stack.Screen name="trips/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="trips/[tripId]/index" />
        <Stack.Screen name="trips/[tripId]/edit" options={{ presentation: 'modal' }} />
        <Stack.Screen name="trips/[tripId]/camera" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="trips/[tripId]/reel" />
        <Stack.Screen name="places/search" options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'MonoplexKR-Thin': require('../assets/fonts/MonoplexKR-Thin.ttf'),
    'MonoplexKR-ExtraLight': require('../assets/fonts/MonoplexKR-ExtraLight.ttf'),
    'MonoplexKR-Light': require('../assets/fonts/MonoplexKR-Light.ttf'),
    'MonoplexKR-Regular': require('../assets/fonts/MonoplexKR-Regular.ttf'),
    'MonoplexKR-Text': require('../assets/fonts/MonoplexKR-Text.ttf'),
    'MonoplexKR-Medium': require('../assets/fonts/MonoplexKR-Medium.ttf'),
    'MonoplexKR-SemiBold': require('../assets/fonts/MonoplexKR-SemiBold.ttf'),
    'MonoplexKR-Bold': require('../assets/fonts/MonoplexKR-Bold.ttf'),
  });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
          <RootNavigator />
        </View>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
