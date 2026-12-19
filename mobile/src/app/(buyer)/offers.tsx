import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { offersApi } from '@/api/endpoints';
import { Category, Offer } from '@/api/types';
import { useAuth } from '@/auth/AuthContext';
import { OfferCard } from '@/components/OfferCard';
import { Chip, colors, EmptyState, ErrorText, Loading } from '@/components/ui';
import { CATEGORIES } from '@/lib/format';
import { currentPosition } from '@/lib/location';

export default function DiscoverScreen() {
  const { user } = useAuth();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [realLocation, setRealLocation] = useState(true);

  const load = useCallback(async () => {
    try {
      const pos = await currentPosition();
      setRealLocation(pos.real);
      setOffers(await offersApi.nearby(pos.latitude, pos.longitude));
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

  const shown = useMemo(
    () => (category ? offers.filter((o) => o.category === category) : offers),
    [offers, category],
  );

  if (loading) return <Loading />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={shown}
        keyExtractor={(o) => String(o.id)}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} tintColor={colors.primary}
                          onRefresh={() => { setRefreshing(true); load(); }} />
        }
        ListHeaderComponent={
          <View style={{ marginBottom: 16 }}>
            <Text style={styles.hello}>Hi, {user?.name?.split(' ')[0]} 👋</Text>
            <Text style={styles.title}>Rescue food nearby</Text>
            <Text style={styles.subtitle}>
              {realLocation ? 'Boxes within 10 km of you' : 'Showing boxes near Bishkek centre'}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Chip label="All" active={category === null} onPress={() => setCategory(null)} />
              {CATEGORIES.map((c) => (
                <Chip key={c.key} label={`${c.emoji} ${c.label}`} active={category === c.key}
                      onPress={() => setCategory(c.key)} />
              ))}
            </ScrollView>
            <ErrorText text={error} />
          </View>
        }
        ListEmptyComponent={
          <EmptyState emoji="🌙" title="No boxes right now"
                      text="Bakeries and cafes publish boxes in the evening. Pull down to refresh." />
        }
        renderItem={({ item }) => (
          <OfferCard offer={item} onPress={() => router.push({ pathname: '/offer/[id]', params: { id: item.id } })} />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { padding: 20, paddingBottom: 40 },
  hello: { fontSize: 15, color: colors.muted },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, marginTop: 2 },
  subtitle: { fontSize: 14, color: colors.muted, marginTop: 4 },
  chips: { gap: 8, paddingVertical: 16 },
});
