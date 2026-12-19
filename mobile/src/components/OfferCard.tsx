import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Offer } from '@/api/types';
import { categoryInfo, discountPercent, distance, pickupWindow, som } from '@/lib/format';
import { colors, shadow } from './ui';

export function OfferCard({ offer, onPress }: { offer: Offer; onPress: () => void }) {
  const cat = categoryInfo(offer.category);
  const off = discountPercent(offer.price, offer.minValue);
  const fewLeft = offer.quantityLeft <= 2;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
      <View style={styles.banner}>
        <Text style={styles.emoji}>{cat.emoji}</Text>
        <View style={styles.discount}>
          <Text style={styles.discountText}>-{off}%</Text>
        </View>
        <View style={[styles.left, fewLeft && { backgroundColor: colors.accentLight }]}>
          <Text style={[styles.leftText, fewLeft && { color: '#8A6D00' }]}>
            {offer.quantityLeft} left
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={{ flex: 1 }}>
          <Text style={styles.store} numberOfLines={1}>{offer.storeName}</Text>
          <Text style={styles.meta} numberOfLines={1}>
            {cat.label} · {pickupWindow(offer.pickupStart, offer.pickupEnd)}
          </Text>
          {offer.distanceKm != null && (
            <Text style={styles.meta}>📍 {distance(offer.distanceKm)}</Text>
          )}
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.oldPrice}>{som(offer.minValue)}</Text>
          <Text style={styles.price}>{som(offer.price)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: 20, overflow: 'hidden', ...shadow },
  banner: {
    height: 96,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 48 },
  discount: {
    position: 'absolute', top: 10, left: 10,
    backgroundColor: colors.primary, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999,
  },
  discountText: { color: colors.white, fontWeight: '800', fontSize: 13 },
  left: {
    position: 'absolute', top: 10, right: 10,
    backgroundColor: colors.white, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999,
  },
  leftText: { fontWeight: '700', fontSize: 12, color: colors.primaryDark },
  body: { flexDirection: 'row', padding: 14, gap: 12, alignItems: 'center' },
  store: { fontSize: 17, fontWeight: '700', color: colors.text },
  meta: { fontSize: 13, color: colors.muted, marginTop: 3 },
  oldPrice: { fontSize: 13, color: colors.muted, textDecorationLine: 'line-through' },
  price: { fontSize: 20, fontWeight: '800', color: colors.primary },
});
