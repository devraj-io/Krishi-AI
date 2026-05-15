import 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { useAppStore } from '../store/appStore';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function RootLayout() {
  const { hasOnboarded, setOnboarded } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkOnboarding();
  }, []);

  const checkOnboarding = async () => {
    try {
      const value = await SecureStore.getItemAsync('hasOnboarded');
      if (value === 'true') {
        setOnboarded(true);
      }
    } catch (e) {
      console.log('Error reading secure store', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return null;

  return (
    <>
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        {!hasOnboarded ? (
          <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        ) : (
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        )}
        {hasOnboarded && (
          <Stack.Screen 
            name="result" 
            options={{ 
              presentation: 'modal', 
              animation: 'slide_from_bottom' 
            }} 
          />
        )}
      </Stack>
    </>
  );
}
