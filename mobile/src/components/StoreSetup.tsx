import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { storesApi } from '@/api/endpoints';
import { Store } from '@/api/types';
import { currentPosition } from '@/lib/location';
import { Button, Card, colors, ErrorText, Input } from './ui';

export function StoreSetup({ onCreated }: { onCreated: (s: Store) => void }) {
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
    if (!pos.real) setError('Location permission denied, using Bishkek centre');
    setLocating(false);
  }

  async function save() {
    if (!name || !address || !coords) {
      setError('Fill name, address and set the location');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      onCreated(await storesApi.create({ name: name.trim(), address: address.trim(), ...coords }));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={{ fontSize: 48 }}>🏪</Text>
      <Text style={styles.title}>Add your place</Text>
      <Text style={styles.subtitle}>Buyers will see it on the list of boxes nearby.</Text>

      <Card style={{ gap: 14, marginTop: 20 }}>
        <Input label="Name" placeholder="e.g. Nan Bishkek bakery" value={name} onChangeText={setName} />
        <Input label="Address" placeholder="e.g. Chui 100" value={address} onChangeText={setAddress} />
        <View style={{ gap: 6 }}>
          <Text style={styles.label}>Location</Text>
          <Text style={styles.muted}>
            {coords ? `✅ ${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}` : 'Stand in your place and tap the button'}
          </Text>
          <Button title="Use my current location" variant="outline" onPress={locate} loading={locating} />
        </View>
        <ErrorText text={error} />
        <Button title="Save place" onPress={save} loading={loading} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 32 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, marginTop: 8 },
  subtitle: { fontSize: 15, color: colors.muted, marginTop: 4 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text },
  muted: { fontSize: 14, color: colors.muted },
});
