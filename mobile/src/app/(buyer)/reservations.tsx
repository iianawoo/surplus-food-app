import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Modal, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { reservationsApi } from '@/api/endpoints';
import { Reservation } from '@/api/types';
import { Badge, Button, Card, colors, EmptyState, ErrorText, Loading } from '@/components/ui';
import { pickupWindow, som, STATUS_LABELS } from '@/lib/format';

export default function OrdersScreen() {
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
      setError(errorMessage(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  function cancel(r: Reservation) {
    Alert.alert('Cancel order?', 'The box will go back to other buyers.', [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Cancel order',
        style: 'destructive',
        onPress: async () => {
          try {
            await reservationsApi.cancel(r.id);
            load();
          } catch (e) {
            Alert.alert('Cannot cancel', errorMessage(e));
          }
        },
      },
    ]);
  }

  if (loading) return <Loading />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={items}
        keyExtractor={(r) => String(r.id)}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} tintColor={colors.primary}
                          onRefresh={() => { setRefreshing(true); load(); }} />
        }
        ListHeaderComponent={
          <View style={{ marginBottom: 16 }}>
            <Text style={styles.title}>My orders</Text>
            <ErrorText text={error} />
          </View>
        }
        ListEmptyComponent={
          <EmptyState emoji="🧾" title="No orders yet" text="Reserve a box on the Discover tab." />
        }
        renderItem={({ item }) => {
          const st = STATUS_LABELS[item.status];
          const active = item.status === 'RESERVED';
          return (
            <Card style={[{ gap: 10 }, !active && { opacity: 0.75 }]}>
              <View style={styles.row}>
                <Text style={styles.store} numberOfLines={1}>{item.storeName}</Text>
                <Badge text={st.text} color={st.color} bg={st.bg} />
              </View>
              <Text style={styles.meta}>📍 {item.address}</Text>
              <Text style={styles.meta}>🕒 {pickupWindow(item.pickupStart, item.pickupEnd)}</Text>
              <Text style={styles.meta}>
                💳 {som(item.price)} · {item.paymentMethod === 'AT_PICKUP' ? 'pay at pickup' : 'paid online'}
              </Text>
              {active && (
                <View style={{ gap: 8, marginTop: 4 }}>
                  <Button title="Show QR code" onPress={() => setQrFor(item)} />
                  <Pressable onPress={() => cancel(item)}>
                    <Text style={styles.cancel}>Cancel order</Text>
                  </Pressable>
                </View>
              )}
            </Card>
          );
        }}
      />

      <Modal visible={qrFor != null} transparent animationType="fade" onRequestClose={() => setQrFor(null)}>
        <Pressable style={styles.backdrop} onPress={() => setQrFor(null)}>
          <View style={styles.qrBox}>
            <Text style={styles.qrTitle}>{qrFor?.storeName}</Text>
            <Text style={styles.meta}>Show this code to the seller</Text>
            <View style={{ padding: 16 }}>
              {qrFor && <QRCode value={qrFor.qrToken} size={220} color={colors.text} />}
            </View>
            <Text style={styles.code}>{qrFor?.qrToken.slice(0, 8).toUpperCase()}</Text>
            <Text style={styles.meta}>{qrFor && pickupWindow(qrFor.pickupStart, qrFor.pickupEnd)}</Text>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  store: { fontSize: 18, fontWeight: '700', color: colors.text, flex: 1 },
  meta: { fontSize: 14, color: colors.muted },
  cancel: { textAlign: 'center', color: colors.danger, fontSize: 15, fontWeight: '600', paddingVertical: 6 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', alignItems: 'center' },
  qrBox: { backgroundColor: colors.white, borderRadius: 24, padding: 24, alignItems: 'center', width: '85%' },
  qrTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
  code: { fontSize: 22, fontWeight: '800', letterSpacing: 4, color: colors.primary, marginBottom: 4 },
});
