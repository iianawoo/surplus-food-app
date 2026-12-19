import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { offersApi, reservationsApi } from '@/api/endpoints';
import { Offer, PaymentMethod } from '@/api/types';
import { BoxImage } from '@/components/BoxImage';
import { Badge, Button, Card, ErrorText, Icon, IconName, Loading, Txt } from '@/components/ui';
import { useT } from '@/i18n';
import { notify } from '@/lib/dialog';
import { countdown, discountPercent, distance, pickupWindow, som } from '@/lib/format';
import { currentPosition } from '@/lib/location';
import { colors, radius } from '@/theme';

export default function OfferScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useT();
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
        setError(errorMessage(e, t));
      }
    })();
  }, [id, t]);

  async function reserve() {
    if (!offer) return;
    setReserving(true);
    setError(null);
    try {
      await reservationsApi.reserve(offer.id, payment);
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      notify(t.reserved, t.reservedText, () => router.replace('/(buyer)/reservations'));
    } catch (e) {
      setError(errorMessage(e, t));
    } finally {
      setReserving(false);
    }
  }

  if (!offer) {
    return error ? <View style={{ padding: 24, paddingTop: 120 }}><ErrorText text={error} /></View> : <Loading />;
  }

  const soldOut = offer.quantityLeft <= 0;
  const off = discountPercent(offer.price, offer.minValue);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 150 }}>
        <BoxImage category={offer.category} photo={offer.photoUrl} height={300} iconSize={96} />

        <View style={styles.sheet}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Badge text={`${t.categories[offer.category]} · ${t.surpriseBox}`} color={colors.primary} bg={colors.primarySoft} />
            <Badge text={`−${off}%`} color={colors.white} bg={colors.ink} />
          </View>
          <Txt v="h1">{offer.storeName}</Txt>
          <View style={styles.row}>
            <Icon name="map-marker" size={18} color={colors.primary} />
            <Txt color={colors.muted} style={{ flex: 1 }}>
              {offer.address}{offer.distanceKm != null ? ` · ${distance(offer.distanceKm, t)}` : ''}
            </Txt>
          </View>

          <Card style={styles.priceCard}>
            <View style={{ gap: 2 }}>
              <Txt v="small" color={colors.muted}>{t.boxValue}</Txt>
              <Txt v="h2" color={colors.muted} style={{ textDecorationLine: 'line-through' }}>{som(offer.minValue, t)}</Txt>
            </View>
            <Icon name="arrow-right" size={22} color={colors.border} />
            <View style={{ alignItems: 'flex-end', gap: 2 }}>
              <Txt v="small" color={colors.muted}>{t.youPay}</Txt>
              <Txt v="h1" color={colors.primary}>{som(offer.price, t)}</Txt>
            </View>
          </Card>

          <Card style={{ gap: 16 }}>
            <Row icon="clock-outline" title={t.pickup}
                 text={`${pickupWindow(offer.pickupStart, offer.pickupEnd, t)} · ${countdown(offer.pickupStart, offer.pickupEnd, t)}`} />
            <Row icon="package-variant" title={t.available} text={`${offer.quantityLeft} ${t.of} ${offer.quantityTotal}`} />
            {offer.description ? <Row icon="basket-outline" title={t.usuallyInside} text={offer.description} /> : null}
          </Card>

          <Txt v="h2" style={{ marginTop: 4 }}>{t.payment}</Txt>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <PayOption title={t.atPickup} sub={t.cashOrCard} icon="cash" active={payment === 'AT_PICKUP'}
                       onPress={() => setPayment('AT_PICKUP')} />
            <PayOption title={t.online} sub={t.demo} icon="credit-card-outline" active={payment === 'ONLINE'}
                       onPress={() => setPayment('ONLINE')} />
          </View>

          <View style={styles.note}>
            <Icon name="information-outline" size={18} color={colors.muted} />
            <Txt v="small" color={colors.muted} style={{ flex: 1 }}>{t.boxNote}</Txt>
          </View>
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <ErrorText text={error} />
        <Button title={soldOut ? t.soldOut : `${t.reserveFor} ${som(offer.price, t)}`} icon="ticket-confirmation-outline"
                onPress={reserve} loading={reserving} disabled={soldOut} />
      </SafeAreaView>
    </View>
  );
}

function Row({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
      <View style={styles.rowIcon}><Icon name={icon} size={20} color={colors.primary} /></View>
      <View style={{ flex: 1 }}>
        <Txt v="small" color={colors.muted}>{title}</Txt>
        <Txt v="bodyBold">{text}</Txt>
      </View>
    </View>
  );
}

function PayOption(props: { title: string; sub: string; icon: IconName; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={props.onPress} style={[styles.pay, props.active && styles.payActive]}>
      <Icon name={props.icon} size={24} color={props.active ? colors.primary : colors.muted} />
      <Txt v="bodyBold" color={props.active ? colors.primary : colors.ink}>{props.title}</Txt>
      <Txt v="small" color={colors.muted}>{props.sub}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sheet: {
    marginTop: -28, backgroundColor: colors.background, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl,
    padding: 20, gap: 14,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: -6 },
  priceCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowIcon: {
    width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primarySoft,
    alignItems: 'center', justifyContent: 'center',
  },
  pay: {
    flex: 1, padding: 14, borderRadius: radius.md, borderWidth: 2, borderColor: colors.border,
    backgroundColor: colors.white, gap: 4,
  },
  payActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  note: { flexDirection: 'row', gap: 8, marginTop: 4 },
  footer: {
    position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, gap: 8,
    backgroundColor: colors.white, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: -4 }, elevation: 8,
  },
});
