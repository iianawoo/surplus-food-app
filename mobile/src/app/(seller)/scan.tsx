import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { reservationsApi } from '@/api/endpoints';
import { Reservation } from '@/api/types';
import { Button, Card, Icon, Input, Txt } from '@/components/ui';
import { useT } from '@/i18n';
import { som } from '@/lib/format';
import { colors, radius } from '@/theme';

type Result = { ok: true; reservation: Reservation } | { ok: false; message: string };

export default function ScanScreen() {
  const { t } = useT();
  const [permission, requestPermission] = useCameraPermissions();
  const [result, setResult] = useState<Result | null>(null);
  const [manual, setManual] = useState('');
  const busy = useRef(false);

  async function confirm(token: string) {
    if (busy.current) return;
    busy.current = true;
    try {
      const r = await reservationsApi.confirmPickup(token.trim());
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setResult({ ok: true, reservation: r });
    } catch (e) {
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setResult({ ok: false, message: errorMessage(e, t) });
    }
  }

  function reset() {
    setResult(null);
    setManual('');
    busy.current = false;
  }

  if (result) {
    const ok = result.ok;
    return (
      <SafeAreaView style={[styles.safe, { justifyContent: 'center', alignItems: 'center', gap: 12 }]}>
        <View style={[styles.resultIcon, { backgroundColor: ok ? colors.greenSoft : colors.dangerSoft }]}>
          <Icon name={ok ? 'check-circle' : 'close-circle'} size={72} color={ok ? colors.green : colors.danger} />
        </View>
        <Txt v="h1" style={{ textAlign: 'center' }}>{ok ? t.handedOver : t.cannotConfirm}</Txt>
        {result.ok ? (
          <Card style={{ width: '100%', gap: 6, alignItems: 'center' }}>
            <Txt v="small" color={colors.muted}>{t.order} #{result.reservation.id}</Txt>
            <Txt v="h2" style={{ textAlign: 'center' }}>
              {result.reservation.paymentMethod === 'AT_PICKUP'
                ? `${t.takeMoney}: ${som(result.reservation.price, t)}`
                : t.alreadyPaid}
            </Txt>
          </Card>
        ) : (
          <Txt color={colors.muted} style={{ textAlign: 'center' }}>{result.message}</Txt>
        )}
        <View style={{ width: '100%', marginTop: 16 }}>
          <Button title={t.scanNext} icon="qrcode-scan" onPress={reset} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Txt v="hero">{t.scanTitle}</Txt>
      <Txt color={colors.muted} style={{ marginTop: 4 }}>{t.scanText}</Txt>

      <View style={styles.cameraBox}>
        {permission?.granted ? (
          <>
            <CameraView style={StyleSheet.absoluteFill} facing="back"
                        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                        onBarcodeScanned={({ data }) => confirm(data)} />
            <View style={styles.frame} />
          </>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, gap: 14 }}>
            <Icon name="camera" size={48} color={colors.white} />
            <Txt color="rgba(255,255,255,0.8)" style={{ textAlign: 'center' }}>{t.cameraNeeded}</Txt>
            <Button title={t.allowCamera} onPress={requestPermission} />
          </View>
        )}
      </View>

      <Txt v="bodyBold" color={colors.muted} style={{ marginTop: 18 }}>{t.noCamera}</Txt>
      <View style={{ gap: 10, marginTop: 8 }}>
        <Input icon="ticket-confirmation-outline" placeholder={t.qrToken} autoCapitalize="none"
               value={manual} onChangeText={setManual} />
        <Button title={t.confirm} variant="dark" onPress={() => manual && confirm(manual)} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: 20, backgroundColor: colors.background },
  cameraBox: { height: 300, borderRadius: radius.xl, overflow: 'hidden', marginTop: 20, backgroundColor: colors.ink },
  frame: {
    position: 'absolute', top: 50, left: 50, right: 50, bottom: 50,
    borderWidth: 3, borderColor: colors.primary, borderRadius: radius.lg,
  },
  resultIcon: { width: 140, height: 140, borderRadius: 70, alignItems: 'center', justifyContent: 'center' },
});
