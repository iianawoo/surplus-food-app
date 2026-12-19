import { Pressable, StyleSheet, View } from 'react-native';
import { Offer } from '@/api/types';
import { useT } from '@/i18n';
import { countdown, discountPercent, distance, som, time } from '@/lib/format';
import { colors, fonts, radius, shadow } from '@/theme';
import { BoxImage } from './BoxImage';
import { Badge, Icon, Txt } from './ui';

export function OfferCard({ offer, onPress, compact }: { offer: Offer; onPress: () => void; compact?: boolean }) {
  const { t } = useT();
  const off = discountPercent(offer.price, offer.minValue);
  const last = offer.quantityLeft === 1;

  return (
    <Pressable onPress={onPress}
               style={({ pressed }) => [styles.card, compact && { width: 250 }, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
      <View>
        <BoxImage category={offer.category} photo={offer.photoUrl} height={compact ? 120 : 150} />
        <View style={styles.topRow}>
          <View style={styles.discount}>
            <Txt v="smallBold" color={colors.white} style={{ fontFamily: fonts.extrabold }}>−{off}%</Txt>
          </View>
          <Badge
            text={last ? t.lastOne : `${offer.quantityLeft} ${t.left}`}
            color={last ? colors.white : colors.ink}
            bg={last ? colors.pink : 'rgba(255,255,255,0.92)'}
            icon={last ? 'fire' : 'package-variant'}
          />
        </View>
      </View>

      <View style={styles.body}>
        <View style={{ flex: 1, gap: 4 }}>
          <Txt v="h3" numberOfLines={1}>{offer.storeName}</Txt>
          <View style={styles.metaRow}>
            <Icon name="clock-outline" size={14} color={colors.muted} />
            <Txt v="small" color={colors.muted}>
              {time(offer.pickupStart)}–{time(offer.pickupEnd)} · {countdown(offer.pickupStart, offer.pickupEnd, t)}
            </Txt>
          </View>
          {offer.distanceKm != null && (
            <View style={styles.metaRow}>
              <Icon name="map-marker" size={14} color={colors.primary} />
              <Txt v="small" color={colors.muted}>{distance(offer.distanceKm, t)}</Txt>
            </View>
          )}
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Txt v="small" color={colors.muted} style={{ textDecorationLine: 'line-through' }}>
            {som(offer.minValue, t)}
          </Txt>
          <Txt v="h2" color={colors.primary}>{som(offer.price, t)}</Txt>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, overflow: 'hidden', ...shadow },
  topRow: {
    position: 'absolute', top: 12, left: 12, right: 12,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  discount: { backgroundColor: colors.ink, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  body: { flexDirection: 'row', padding: 14, gap: 12, alignItems: 'center' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
});
