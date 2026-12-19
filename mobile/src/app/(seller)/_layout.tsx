import { tabIcon, tabOptions, Tabs } from '@/components/TabBar';
import { useT } from '@/i18n';

export default function SellerLayout() {
  const { t } = useT();
  return (
    <Tabs screenOptions={tabOptions}>
      <Tabs.Screen name="boxes" options={{ title: t.tabs.boxes, tabBarIcon: tabIcon('storefront-outline') }} />
      <Tabs.Screen name="scan" options={{ title: t.tabs.scan, tabBarIcon: tabIcon('qrcode-scan') }} />
      <Tabs.Screen name="account" options={{ title: t.tabs.profile, tabBarIcon: tabIcon('account-circle-outline') }} />
    </Tabs>
  );
}
