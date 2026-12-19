import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { reservationsApi } from '@/api/endpoints';
import { Reservation } from '@/api/types';
import { Button, Card, colors, Input } from '@/components/ui';
import { som } from '@/lib/format';

type Result = { ok: true; reservation: Reservation } | { ok: false; message: string };

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [result, setResult] = useState<Result | null>(null);
  const [manual, setManual] = useState('');
  const busy = useRef(false);

  async function confirm(token: string) {
    if (busy.current) return;
    busy.current = true;
    try {
      const r = await reservationsApi.confirmPickup(token.trim());
      setResult({ ok: true, reservation: r });
    } catch (e) {
      setResult({ ok: false, message: errorMessage(e) });
    }
  }

  function reset() {
    setResult(null);
    setManual('');
    busy.current = false;
  }

  if (result) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]}>
        <Text style={{ fontSize: 72 }}>{result.ok ? '✅' : '⛔'}</Text>
        <Text style={styles.title}>{result.ok ? 'Order handed over' : 'Cannot confirm'}</Text>
        {result.ok ? (
          <Card style={{ width: '100%', gap: 6, marginTop: 16 }}>
            <Text style={styles.muted}>Order #{result.reservation.id}</Text>
            <Text style={styles.big}>
              {result.reservation.paymentMethod === 'AT_PICKUP'
                ? `Take ${som(result.reservation.price)} from the buyer`
                : 'Already paid online'}
            </Text>
          </Card>
        ) : (
          <Text style={[styles.muted, { textAlign: 'center', marginTop: 8 }]}>{result.message}</Text>
        )}
        <View style={{ width: '100%', marginTop: 28 }}>
          <Button title="Scan next" onPress={reset} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>Scan buyer QR</Text>
      <Text style={styles.muted}>Point the camera at the code in the buyer app</Text>

      <View style={styles.cameraBox}>
        {permission?.granted ? (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => confirm(data)}
          />
        ) : (
          <View style={[styles.center, { flex: 1, padding: 20, gap: 12 }]}>
            <Text style={[styles.muted, { textAlign: 'center' }]}>Camera access is needed to scan codes</Text>
            <Button title="Allow camera" onPress={requestPermission} />
          </View>
        )}
      </View>

      <Text style={[styles.muted, { marginTop: 16 }]}>No camera? Paste the code:</Text>
      <View style={{ gap: 8, marginTop: 8 }}>
        <Input placeholder="QR token" autoCapitalize="none" value={manual} onChangeText={setManual} />
        <Button title="Confirm" variant="outline" onPress={() => manual && confirm(manual)} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: 20, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, marginTop: 8 },
  muted: { fontSize: 15, color: colors.muted, marginTop: 4 },
  big: { fontSize: 18, fontWeight: '700', color: colors.text },
  cameraBox: {
    height: 300, borderRadius: 24, overflow: 'hidden', marginTop: 20,
    backgroundColor: '#111', borderWidth: 3, borderColor: colors.primary,
  },
});
