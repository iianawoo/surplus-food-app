import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Modal, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { reservationsApi } from '@/api/endpoints';
import { Reservation } from '@/api/types';
import { BoxImage } from '@/components/BoxImage';
import { Badge, Button, EmptyState, ErrorText, Icon, Loading, Txt } from '@/components/ui';
import { useT } from '@/i18n';
import { confirmAction, notify } from '@/lib/dialog';
import { countdown, pickupWindow, som, STATUS_COLORS } from '@/lib/format';
import { colors, radius, shadow } from '@/theme';

export default function OrdersScreen() {
  const { t } = useT();
  const [items, setItems] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qrFor, setQrFor] = useState<Reservation | null>(null);

  const load = useCallback(async () => {
    try {
      setItems(await reservationsApi.my());
      setError(null);
    } catch (e) {
      setError(errorMessage(e, t));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  function cancel(r: Reservation) {
    confirmAction(t.cancelQuestion, t.cancelText, t.cancelOrder, async () => {
      try {
        await reservationsApi.cancel(r.id);
        load();
      } catch (e) {
        notify(t.cannotCancel, errorMessage(e, t));
      }
    });
  }

  if (loading) return <Loading />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={items}
        keyExtractor={(r) => String(r.id)}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} tintColor={colors.primary}
                          onRefresh={() => { setRefreshing(true); load(); }} />
        }
        ListHeaderComponent={
          <View style={{ marginBottom: 18, gap: 10 }}>
            <Txt v="hero">{t.myOrders}</Txt>
            <ErrorText text={error} />
          </View>
        }
        ListEmptyComponent={<EmptyState icon="ticket-outline" title={t.noOrders} text={t.noOrdersText} />}
        renderItem={({ item }) => {
          const st = STATUS_COLORS[item.status];
          const active = item.status === 'RESERVED';
          return (
            <View style={[styles.ticket, !active && { opacity: 0.7 }]}>
              <View style={styles.ticketTop}>
                <BoxImage category={item.category} photo={null} height={64} iconSize={30}
                          style={{ width: 64, borderRadius: 16, overflow: 'hidden' }} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Txt v="h3" numberOfLines={1}>{item.storeName}</Txt>
                  <Badge text={t.status[item.status]} color={st.color} bg={st.bg} />
                </View>
                <Txt v="h2" color={colors.primary}>{som(item.price, t)}</Txt>
              </View>

              <View style={styles.cut}>
                <View style={[styles.hole, { left: -12 }]} />
                <View style={styles.dash} />
                <View style={[styles.hole, { right: -12 }]} />
              </View>

              <View style={{ gap: 8, padding: 16, paddingTop: 4 }}>
                <Line icon="clock-outline"
                      text={`${pickupWindow(item.pickupStart, item.pickupEnd, t)}${active ? ` · ${countdown(item.pickupStart, item.pickupEnd, t)}` : ''}`} />
                <Line icon="map-marker" text={item.address} />
                <Line icon="cash" text={paymentText(item, t)} />
                {active && (
                  <View style={{ gap: 6, marginTop: 6 }}>
                    <Button title={t.showQr} icon="qrcode" onPress={() => setQrFor(item)} />
                    <Pressable onPress={() => cancel(item)} style={{ paddingVertical: 8 }}>
                      <Txt v="bodyBold" color={colors.danger} style={{ textAlign: 'center' }}>{t.cancelOrder}</Txt>
                    </Pressable>
                  </View>
                )}
              </View>
            </View>
          );
        }}
      />

      <Modal visible={qrFor != null} transparent animationType="fade" onRequestClose={() => setQrFor(null)}>
        <Pressable style={styles.backdrop} onPress={() => setQrFor(null)}>
          <View style={styles.qrBox}>
            <Txt v="h2" style={{ textAlign: 'center' }}>{qrFor?.storeName}</Txt>
            <Txt v="small" color={colors.muted}>{t.showToSeller}</Txt>
            <View style={styles.qrFrame}>
              {qrFor && <QRCode value={qrFor.qrToken} size={210} color={colors.ink} />}
            </View>
            <Txt v="h2" color={colors.primary} style={{ letterSpacing: 4 }}>{qrFor?.qrToken.slice(0, 8).toUpperCase()}</Txt>
            <Txt v="smallBold" color={colors.muted}>{qrFor && pickupWindow(qrFor.pickupStart, qrFor.pickupEnd, t)}</Txt>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function paymentText(r: Reservation, t: ReturnType<typeof useT>['t']) {
  if (r.paymentStatus === 'REFUNDED') return t.refunded;
  if (r.paymentStatus === 'PAID') return r.paymentMethod === 'ONLINE' ? t.paidOnline : t.paid;
  return t.payAtPickup;
}

function Line({ icon, text }: { icon: 'clock-outline' | 'map-marker' | 'cash'; text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
      <Icon name={icon} size={17} color={colors.muted} />
      <Txt v="small" color={colors.muted} style={{ flex: 1 }}>{text}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { padding: 20, paddingBottom: 40 },
  ticket: { backgroundColor: colors.white, borderRadius: radius.lg, ...shadow },
  ticketTop: { flexDirection: 'row', gap: 12, alignItems: 'center', padding: 16, paddingBottom: 12 },
  cut: { height: 24, justifyContent: 'center' },
  hole: { position: 'absolute', width: 24, height: 24, borderRadius: 12, backgroundColor: colors.background },
  dash: { marginHorizontal: 18, borderTopWidth: 2, borderStyle: 'dashed', borderColor: colors.border },
  backdrop: { flex: 1, backgroundColor: 'rgba(30,27,46,0.65)', justifyContent: 'center', alignItems: 'center' },
  qrBox: { backgroundColor: colors.white, borderRadius: radius.xl, padding: 24, alignItems: 'center', width: '86%', gap: 6 },
  qrFrame: { padding: 16, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.primarySoft, marginVertical: 10 },
});
