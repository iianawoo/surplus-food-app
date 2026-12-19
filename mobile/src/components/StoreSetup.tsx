import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { storesApi } from '@/api/endpoints';
import { Store } from '@/api/types';
import { useT } from '@/i18n';
import { currentPosition } from '@/lib/location';
import { colors } from '@/theme';
import { Button, Card, ErrorText, Icon, Input, Txt } from './ui';

export function StoreSetup({ onCreated }: { onCreated: (s: Store) => void }) {
  const { t } = useT();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);

  async function locate() {
    setLocating(true);
    const pos = await currentPosition();
    setCoords({ latitude: pos.latitude, longitude: pos.longitude });
    setError(pos.real ? null : t.locationDenied);
    setLocating(false);
  }

  async function save() {
    if (!name || !address || !coords) return setError(t.fillPlace);
    setLoading(true);
    setError(null);
    try {
      onCreated(await storesApi.create({ name: name.trim(), address: address.trim(), ...coords }));
    } catch (e) {
      setError(errorMessage(e, t));
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.icon}><Icon name="storefront-outline" size={40} color={colors.primary} /></View>
      <Txt v="hero">{t.addPlace}</Txt>
      <Txt color={colors.muted}>{t.addPlaceText}</Txt>

      <Card style={{ gap: 14, marginTop: 8 }}>
        <Input label={t.placeName} icon="storefront-outline" placeholder={t.placeNameHint} value={name} onChangeText={setName} />
        <Input label={t.address} icon="map-marker-outline" placeholder={t.addressHint} value={address} onChangeText={setAddress} />
        <View style={{ gap: 8 }}>
          <Txt v="smallBold">{t.location}</Txt>
          <Txt v="small" color={coords ? colors.green : colors.muted}>
            {coords ? `✓ ${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}` : t.locationHint}
          </Txt>
          <Button title={t.useLocation} icon="crosshairs-gps" variant="outline" onPress={locate} loading={locating} />
        </View>
        <ErrorText text={error} />
        <Button title={t.savePlace} onPress={save} loading={loading} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 32, gap: 10 },
  icon: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primarySoft,
    alignItems: 'center', justifyContent: 'center', marginBottom: 6,
  },
});
