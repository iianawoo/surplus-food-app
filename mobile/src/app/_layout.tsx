import { Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold } from '@expo-google-fonts/manrope';
import { Lora_600SemiBold, Lora_700Bold, useFonts } from '@expo-google-fonts/lora';
import { YesevaOne_400Regular } from '@expo-google-fonts/yeseva-one';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AuthProvider } from '@/auth/AuthContext';
import { I18nProvider } from '@/i18n';
import { colors, fonts } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({
    YesevaOne_400Regular, Lora_600SemiBold, Lora_700Bold,
    Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold,
  });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <I18nProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
            headerTitleStyle: { fontFamily: fonts.extrabold },
            headerTintColor: colors.ink,
          }}>
          <Stack.Screen name="offer/[id]" options={{ headerShown: true, title: '', headerTransparent: true }} />
          <Stack.Screen name="new-box" options={{ headerShown: true, title: '', presentation: 'modal' }} />
        </Stack>
      </AuthProvider>
    </I18nProvider>
  );
}
