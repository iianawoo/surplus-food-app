import { tabIcon, tabOptions, Tabs } from '@/components/TabBar';
import { useT } from '@/i18n';

export default function BuyerLayout() {
  const { t } = useT();
  return (
    <Tabs screenOptions={tabOptions}>
      <Tabs.Screen name="offers" options={{ title: t.tabs.discover, tabBarIcon: tabIcon('compass-outline') }} />
      <Tabs.Screen name="map" options={{ title: t.tabs.map, tabBarIcon: tabIcon('map-outline') }} />
      <Tabs.Screen name="reservations" options={{ title: t.tabs.orders, tabBarIcon: tabIcon('ticket-confirmation-outline') }} />
      <Tabs.Screen name="profile" options={{ title: t.tabs.profile, tabBarIcon: tabIcon('account-circle-outline') }} />
    </Tabs>
  );
}
