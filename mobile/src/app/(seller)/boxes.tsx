import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { offersApi, storesApi } from '@/api/endpoints';
import { Offer, Store } from '@/api/types';
import { StoreSetup } from '@/components/StoreSetup';
import { Badge, Card, colors, EmptyState, ErrorText, Loading, shadow } from '@/components/ui';
import { categoryInfo, pickupWindow, som } from '@/lib/format';

export default function BoxesScreen() {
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

  if (loading) return <Loading />;

  if (!store) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ErrorText text={error} />
        <StoreSetup onCreated={(s) => setStore(s)} />
      </SafeAreaView>
    );
  }

  const active = offers.filter((o) => o.status === 'ACTIVE' && new Date(o.pickupEnd) > new Date());
  const reservedToday = active.reduce((sum, o) => sum + (o.quantityTotal - o.quantityLeft), 0);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={offers}
        keyExtractor={(o) => String(o.id)}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} tintColor={colors.primary}
                          onRefresh={() => { setRefreshing(true); load(); }} />
        }
        ListHeaderComponent={
          <View style={{ marginBottom: 16, gap: 14 }}>
            <View>
              <Text style={styles.muted}>{store.address}</Text>
              <Text style={styles.title}>{store.name}</Text>
            </View>
            <View style={styles.stats}>
              <Stat value={String(active.length)} label="active boxes" />
              <Stat value={String(reservedToday)} label="reserved now" />
              <Stat value={String(offers.reduce((s, o) => s + (o.quantityTotal - o.quantityLeft), 0))} label="total saved" />
            </View>
            <ErrorText text={error} />
          </View>
        }
        ListEmptyComponent={
          <EmptyState emoji="📦" title="No boxes yet" text="Publish your first box with today's surplus." />
        }
        renderItem={({ item }) => <SellerOffer offer={item} />}
      />

      <Pressable style={styles.fab}
                 onPress={() => router.push({ pathname: '/new-box', params: { storeId: store.id } })}>
        <Text style={styles.fabText}>＋ New box</Text>
      </Pressable>
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <Card style={{ flex: 1, padding: 12, alignItems: 'center' }}>
      <Text style={{ fontSize: 22, fontWeight: '800', color: colors.primary }}>{value}</Text>
      <Text style={{ fontSize: 12, color: colors.muted, textAlign: 'center' }}>{label}</Text>
    </Card>
  );
}

function SellerOffer({ offer }: { offer: Offer }) {
  const cat = categoryInfo(offer.category);
  const reserved = offer.quantityTotal - offer.quantityLeft;
  const finished = new Date(offer.pickupEnd) < new Date();
  const progress = offer.quantityTotal ? reserved / offer.quantityTotal : 0;

  return (
    <Card style={[{ gap: 10 }, finished && { opacity: 0.6 }]}>
      <View style={styles.row}>
        <Text style={styles.offerTitle}>{cat.emoji} {cat.label} box · {som(offer.price)}</Text>
        {finished ? (
          <Badge text="Finished" color={colors.muted} bg="#F1F1F1" />
        ) : offer.quantityLeft === 0 ? (
          <Badge text="Sold out" color="#8A6D00" bg={colors.accentLight} />
        ) : (
          <Badge text="Active" color={colors.primaryDark} bg={colors.primaryLight} />
        )}
      </View>
      <Text style={styles.muted}>🕒 {pickupWindow(offer.pickupStart, offer.pickupEnd)}</Text>
      <View style={styles.track}>
        <View style={[styles.bar, { width: `${Math.round(progress * 100)}%` }]} />
      </View>
      <Text style={styles.muted}>{reserved} of {offer.quantityTotal} reserved</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { padding: 20, paddingBottom: 110 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  muted: { fontSize: 14, color: colors.muted },
  stats: { flexDirection: 'row', gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  offerTitle: { fontSize: 16, fontWeight: '700', color: colors.text, flex: 1 },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.primaryLight, overflow: 'hidden' },
  bar: { height: 8, borderRadius: 4, backgroundColor: colors.primary },
  fab: {
    position: 'absolute', right: 20, bottom: 24, backgroundColor: colors.primary,
    paddingHorizontal: 22, paddingVertical: 15, borderRadius: 999, ...shadow,
  },
  fabText: { color: colors.white, fontSize: 16, fontWeight: '800' },
});
