import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Offer } from '@/api/types';
import { useT } from '@/i18n';
import { som } from '@/lib/format';
import { colors, fonts, shadow } from '@/theme';
import { OfferCard } from './OfferCard';
import { Txt } from './ui';

export function OffersMap({ offers, center, onOpen }: {
  offers: Offer[];
  center: { latitude: number; longitude: number };
  onOpen: (o: Offer) => void;
}) {
  const { t } = useT();
  const [selected, setSelected] = useState<Offer | null>(null);

  return (
    <View style={{ flex: 1 }}>
      <MapView
        style={StyleSheet.absoluteFill}
        initialRegion={{ ...center, latitudeDelta: 0.08, longitudeDelta: 0.08 }}
        showsUserLocation
        onPress={() => setSelected(null)}>
        {offers.map((o) => (
          <Marker key={o.id} coordinate={{ latitude: o.latitude, longitude: o.longitude }}
                  onPress={(e) => { e.stopPropagation(); setSelected(o); }}>
            <View style={[styles.pin, selected?.id === o.id && { backgroundColor: colors.ink }]}>
              <Txt v="smallBold" color={colors.white} style={{ fontFamily: fonts.extrabold }}>
                {som(o.price, t)}
              </Txt>
            </View>
          </Marker>
        ))}
      </MapView>
      {selected && (
        <View style={styles.sheet}>
          <OfferCard offer={selected} onPress={() => onOpen(selected)} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pin: {
    backgroundColor: colors.primary, paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: 999, borderWidth: 2, borderColor: colors.white, ...shadow,
  },
  sheet: { position: 'absolute', left: 16, right: 16, bottom: 16 },
});
