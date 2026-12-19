import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { offersApi } from '@/api/endpoints';
import { Offer } from '@/api/types';
import { OffersMap } from '@/components/OffersMap';
import { Loading } from '@/components/ui';
import { BISHKEK, currentPosition } from '@/lib/location';

export default function MapScreen() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [center, setCenter] = useState(BISHKEK);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const pos = await currentPosition();
        setCenter({ latitude: pos.latitude, longitude: pos.longitude });
        try {
          setOffers(await offersApi.nearby(pos.latitude, pos.longitude, 20));
        } catch {
          setOffers([]);
        }
        setLoading(false);
      })();
    }, []),
  );

  if (loading) return <Loading />;

  return (
    <View style={{ flex: 1 }}>
      <OffersMap offers={offers} center={center}
                 onOpen={(o) => router.push({ pathname: '/offer/[id]', params: { id: o.id } })} />
    </View>
  );
}
