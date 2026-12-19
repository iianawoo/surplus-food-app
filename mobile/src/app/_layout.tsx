import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '@/auth/AuthContext';
import { colors } from '@/components/ui';

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen
          name="offer/[id]"
          options={{ headerShown: true, title: '', headerTransparent: true, headerTintColor: colors.text }}
        />
        <Stack.Screen
          name="new-box"
          options={{ headerShown: true, title: 'New box', presentation: 'modal' }}
        />
      </Stack>
    </AuthProvider>
  );
}
