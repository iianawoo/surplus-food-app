import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { offersApi, reservationsApi } from '@/api/endpoints';
import { Offer, PaymentMethod } from '@/api/types';
import { Button, Card, colors, ErrorText, Loading } from '@/components/ui';
import { categoryInfo, discountPercent, distance, pickupWindow, som } from '@/lib/format';
import { currentPosition } from '@/lib/location';

export default function OfferScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [offer, setOffer] = useState<Offer | null>(null);
  const [payment, setPayment] = useState<PaymentMethod>('AT_PICKUP');
  const [error, setError] = useState<string | null>(null);
  const [reserving, setReserving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const pos = await currentPosition();
        setOffer(await offersApi.one(Number(id), pos.latitude, pos.longitude));
      } catch (e) {
        setError(errorMessage(e));
      }
    })();
  }, [id]);

  async function reserve() {
    if (!offer) return;
    setReserving(true);
    setError(null);
    try {
      await reservationsApi.reserve(offer.id, payment);
      Alert.alert('Reserved! 🎉', `Show the QR code at ${offer.storeName} during pickup time.`, [
        { text: 'See my order', onPress: () => router.replace('/(buyer)/reservations') },
      ]);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setReserving(false);
    }
  }

  if (!offer) {
    return error ? <View style={{ padding: 24, paddingTop: 100 }}><ErrorText text={error} /></View> : <Loading />;
  }

  const cat = categoryInfo(offer.category);
  const soldOut = offer.quantityLeft <= 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        <View style={styles.hero}>
          <Text style={{ fontSize: 88 }}>{cat.emoji}</Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.category}>{cat.label.toUpperCase()} SURPRISE BOX</Text>
          <Text style={styles.store}>{offer.storeName}</Text>
          <Text style={styles.address}>
            📍 {offer.address}{offer.distanceKm != null ? ` · ${distance(offer.distanceKm)}` : ''}
          </Text>

          <Card style={styles.priceCard}>
            <View>
              <Text style={styles.valueLabel}>Box value at least</Text>
              <Text style={styles.value}>{som(offer.minValue)}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.valueLabel}>You pay</Text>
              <Text style={styles.price}>{som(offer.price)}</Text>
              <Text style={styles.save}>save {discountPercent(offer.price, offer.minValue)}%</Text>
            </View>
          </Card>

          <Card style={{ gap: 12 }}>
            <Row icon="🕒" title="Pickup" text={pickupWindow(offer.pickupStart, offer.pickupEnd)} />
            <Row icon="📦" title="Available" text={`${offer.quantityLeft} of ${offer.quantityTotal} boxes`} />
            {offer.description ? <Row icon="🧺" title="Usually inside" text={offer.description} /> : null}
          </Card>

          <Text style={styles.section}>Payment</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <PayOption title="At pickup" sub="Cash or card" active={payment === 'AT_PICKUP'}
                       onPress={() => setPayment('AT_PICKUP')} />
            <PayOption title="Online" sub="Demo mode" active={payment === 'ONLINE'}
                       onPress={() => setPayment('ONLINE')} />
          </View>

          <Text style={styles.note}>
            The exact content depends on what is left at the end of the day. Please come during the pickup time.
          </Text>
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <ErrorText text={error} />
        <Button title={soldOut ? 'Sold out' : `Reserve for ${som(offer.price)}`} onPress={reserve}
                loading={reserving} disabled={soldOut} />
      </SafeAreaView>
    </View>
  );
}

function Row({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <Text style={{ fontSize: 20 }}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 13, color: colors.muted }}>{title}</Text>
        <Text style={{ fontSize: 16, color: colors.text, fontWeight: '600' }}>{text}</Text>
      </View>
    </View>
  );
}

function PayOption(props: { title: string; sub: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={props.onPress} style={[styles.pay, props.active && styles.payActive]}>
      <Text style={[styles.payTitle, props.active && { color: colors.primary }]}>{props.title}</Text>
      <Text style={styles.paySub}>{props.sub}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: { height: 230, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center', paddingTop: 40 },
  content: { padding: 20, gap: 14 },
  category: { fontSize: 12, fontWeight: '800', color: colors.primary, letterSpacing: 1 },
  store: { fontSize: 26, fontWeight: '800', color: colors.text, marginTop: -8 },
  address: { fontSize: 15, color: colors.muted, marginTop: -6 },
  priceCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  valueLabel: { fontSize: 13, color: colors.muted },
  value: { fontSize: 18, color: colors.muted, textDecorationLine: 'line-through', marginTop: 2 },
  price: { fontSize: 28, fontWeight: '800', color: colors.primary },
  save: { fontSize: 13, fontWeight: '700', color: colors.accent },
  section: { fontSize: 17, fontWeight: '700', color: colors.text, marginTop: 4 },
  pay: { flex: 1, padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.white },
  payActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  payTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  paySub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  note: { fontSize: 13, color: colors.muted, lineHeight: 19 },
  footer: {
    position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, gap: 8,
    backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border,
  },
});
