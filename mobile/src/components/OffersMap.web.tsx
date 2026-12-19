import { View } from 'react-native';
import { Offer } from '@/api/types';
import { useT } from '@/i18n';
import { EmptyState } from './ui';

// react-native-maps has no web version
export function OffersMap(_: {
  offers: Offer[];
  center: { latitude: number; longitude: number };
  onOpen: (o: Offer) => void;
}) {
  const { t } = useT();
  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <EmptyState icon="map-outline" title={t.tabs.map} text={t.mapWebOnly} />
    </View>
  );
}
