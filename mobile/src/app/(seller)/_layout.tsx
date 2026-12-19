import { Tabs } from 'expo-router/js-tabs';
import { Text } from 'react-native';
import { colors } from '@/components/ui';

function icon(emoji: string) {
  return ({ focused }: { focused: boolean }) => (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>
  );
}

export default function SellerLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border },
      }}>
      <Tabs.Screen name="boxes" options={{ title: 'My boxes', tabBarIcon: icon('📦') }} />
      <Tabs.Screen name="scan" options={{ title: 'Scan QR', tabBarIcon: icon('📷') }} />
      <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: icon('👤') }} />
    </Tabs>
  );
}
