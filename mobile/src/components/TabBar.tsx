import { Tabs } from 'expo-router/js-tabs';
import { ColorValue } from 'react-native';
import { colors, fonts } from '@/theme';
import { Icon, IconName } from './ui';

export function tabIcon(name: IconName) {
  return ({ color }: { color: ColorValue }) => <Icon name={name} size={24} color={String(color)} />;
}

export const tabOptions = {
  headerShown: false,
  tabBarActiveTintColor: colors.primary,
  tabBarInactiveTintColor: '#B0A9BC',
  tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 11 },
  tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border, height: 64, paddingTop: 6 },
};

export { Tabs };
