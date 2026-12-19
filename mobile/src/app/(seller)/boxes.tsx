import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { offersApi, storesApi } from '@/api/endpoints';
import { Offer, Store } from '@/api/types';
import { BoxImage } from '@/components/BoxImage';
import { StoreSetup } from '@/components/StoreSetup';
import { Badge, EmptyState, ErrorText, Icon, Loading, Txt } from '@/components/ui';
import { useT } from '@/i18n';
import { pickupWindow, som } from '@/lib/format';
import { colors, gradients, radius, shadow } from '@/theme';

export default function BoxesScreen() {
  const { t } = useT();
  const [store, setStore] = useState<Store | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const stores = await storesApi.my();
      setStore(stores[0] ?? null);
      if (stores.length > 0) setOffers(await offersApi.my());
      setError(null);
    } catch (e) {
      setError(errorMessage(e, t));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (loading) return <Loading />;

  if (!store) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
        <View style={{ paddingHorizontal: 20 }}><ErrorText text={error} /></View>
        <StoreSetup onCreated={setStore} />
      </SafeAreaView>
    );
  }

  const live = offers.filter((o) => o.status === 'ACTIVE' && new Date(o.pickupEnd) > new Date());
  const reservedNow = live.reduce((s, o) => s + (o.quantityTotal - o.quantityLeft), 0);
  const total = offers.reduce((s, o) => s + (o.quantityTotal - o.quantityLeft), 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList
        data={offers}
        keyExtractor={(o) => String(o.id)}
        contentContainerStyle={{ paddingBottom: 120 }}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} tintColor={colors.primary}
                          onRefresh={() => { setRefreshing(true); load(); }} />
        }
        ListHeaderComponent={
          <View style={{ marginBottom: 16 }}>
            <LinearGradient colors={gradients.night} style={styles.header}>
              <SafeAreaView edges={['top']}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name="map-marker" size={16} color={colors.primary} />
                  <Txt v="smallBold" color="rgba(255,255,255,0.75)">{store.address}</Txt>
                </View>
                <Txt v="hero" color={colors.white} style={{ marginTop: 6 }}>{store.name}</Txt>
              </SafeAreaView>
            </LinearGradient>
            <View style={styles.stats}>
              <Stat value={live.length} label={t.activeBoxes} color={colors.primary} />
              <Stat value={reservedNow} label={t.reservedNow} color={colors.pink} />
              <Stat value={total} label={t.totalSaved} color={colors.green} />
            </View>
            <View style={{ paddingHorizontal: 20 }}><ErrorText text={error} /></View>
          </View>
        }
        ListEmptyComponent={<EmptyState icon="package-variant" title={t.noSellerBoxes} text={t.noSellerBoxesText} />}
        renderItem={({ item }) => <SellerOffer offer={item} />}
      />

      <Pressable onPress={() => router.push({ pathname: '/new-box', params: { storeId: store.id } })}
                 style={({ pressed }) => [styles.fabWrap, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
        <LinearGradient colors={gradients.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fab}>
          <Icon name="plus" size={22} color={colors.white} />
          <Txt v="bodyBold" color={colors.white}>{t.newBox}</Txt>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

function Stat({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <View style={styles.stat}>
      <Txt v="h1" color={color}>{value}</Txt>
      <Txt v="small" color={colors.muted} style={{ textAlign: 'center' }}>{label}</Txt>
    </View>
  );
}

function SellerOffer({ offer }: { offer: Offer }) {
  const { t } = useT();
  const reserved = offer.quantityTotal - offer.quantityLeft;
  const finished = new Date(offer.pickupEnd) < new Date();
  const progress = offer.quantityTotal ? reserved / offer.quantityTotal : 0;

  return (
    <View style={[styles.offer, finished && { opacity: 0.55 }]}>
      <BoxImage category={offer.category} photo={offer.photoUrl} height={72} iconSize={32}
                style={{ width: 72, borderRadius: 16, overflow: 'hidden' }} />
      <View style={{ flex: 1, gap: 6 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <Txt v="h3" numberOfLines={1} style={{ flex: 1 }}>{t.categories[offer.category]} · {som(offer.price, t)}</Txt>
          {finished ? <Badge text={t.finished} color={colors.muted} bg="#F2F0F5" />
            : offer.quantityLeft === 0 ? <Badge text={t.soldOut} color="#8A6400" bg={colors.yellowSoft} />
            : <Badge text={t.active} color="#0E7C3E" bg={colors.greenSoft} />}
        </View>
        <Txt v="small" color={colors.muted}>{pickupWindow(offer.pickupStart, offer.pickupEnd, t)}</Txt>
        <View style={styles.track}>
          <LinearGradient colors={gradients.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                          style={[styles.bar, { width: `${Math.max(4, Math.round(progress * 100))}%` }]} />
        </View>
        <Txt v="smallBold" color={colors.muted}>{reserved} {t.of} {offer.quantityTotal} {t.reservedOf}</Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 56, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  stats: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginTop: -36, marginBottom: 8 },
  stat: { flex: 1, backgroundColor: colors.white, borderRadius: radius.lg, padding: 14, alignItems: 'center', ...shadow },
  offer: {
    flexDirection: 'row', gap: 14, backgroundColor: colors.white, borderRadius: radius.lg,
    padding: 12, marginHorizontal: 20, ...shadow,
  },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.primarySoft, overflow: 'hidden' },
  bar: { height: 8, borderRadius: 4 },
  fabWrap: { position: 'absolute', right: 20, bottom: 20, borderRadius: radius.pill, ...shadow },
  fab: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 22, paddingVertical: 16, borderRadius: radius.pill },
});
