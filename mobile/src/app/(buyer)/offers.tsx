import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { offersApi } from '@/api/endpoints';
import { Category, Offer } from '@/api/types';
import { useAuth } from '@/auth/AuthContext';
import { OfferCard } from '@/components/OfferCard';
import { Chip, EmptyState, ErrorText, Icon, Loading, Txt } from '@/components/ui';
import { useT } from '@/i18n';
import { CATEGORY_KEYS, CATEGORY_STYLE } from '@/lib/format';
import { currentPosition } from '@/lib/location';
import { colors, gradients, radius } from '@/theme';

export default function DiscoverScreen() {
  const { user } = useAuth();
  const { t } = useT();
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
      setError(errorMessage(e, t));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const shown = useMemo(() => (category ? offers.filter((o) => o.category === category) : offers), [offers, category]);
  const almostGone = useMemo(() => offers.filter((o) => o.quantityLeft <= 2), [offers]);
  const open = (o: Offer) => router.push({ pathname: '/offer/[id]', params: { id: o.id } });

  if (loading) return <Loading />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList
        data={shown}
        keyExtractor={(o) => String(o.id)}
        contentContainerStyle={{ paddingBottom: 32 }}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} tintColor={colors.primary}
                          onRefresh={() => { setRefreshing(true); load(); }} />
        }
        ListHeaderComponent={
          <View>
            <LinearGradient colors={gradients.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.header}>
              <SafeAreaView edges={['top']}>
                <Txt v="bodyBold" color="rgba(255,255,255,0.9)">{t.hi}, {user?.name?.split(' ')[0]} 👋</Txt>
                <Txt v="hero" color={colors.white} style={{ marginTop: 4 }}>{t.rescueNearby}</Txt>
                <View style={styles.locPill}>
                  <Icon name="map-marker" size={16} color={colors.white} />
                  <Txt v="smallBold" color={colors.white}>{realLocation ? t.nearYou : t.nearCentre}</Txt>
                </View>
              </SafeAreaView>
            </LinearGradient>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Chip label={t.all} active={category === null} onPress={() => setCategory(null)} />
              {CATEGORY_KEYS.map((c) => (
                <Chip key={c} label={t.categories[c]} icon={CATEGORY_STYLE[c].icon}
                      active={category === c} onPress={() => setCategory(c)} />
              ))}
            </ScrollView>

            <View style={{ paddingHorizontal: 20 }}><ErrorText text={error} /></View>

            {almostGone.length > 0 && category === null && (
              <View style={{ marginBottom: 8 }}>
                <View style={styles.sectionRow}>
                  <Icon name="fire" size={20} color={colors.pink} />
                  <Txt v="h2">{t.endingSoon}</Txt>
                </View>
                <FlatList
                  horizontal
                  data={almostGone}
                  keyExtractor={(o) => `s${o.id}`}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: 20, gap: 14, paddingBottom: 12 }}
                  renderItem={({ item }) => <OfferCard offer={item} compact onPress={() => open(item)} />}
                />
              </View>
            )}

            {shown.length > 0 && (
              <View style={styles.sectionRow}>
                <Icon name="basket" size={20} color={colors.primary} />
                <Txt v="h2">{t.allBoxes}</Txt>
                <Txt v="bodyBold" color={colors.muted}>· {shown.length}</Txt>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={<EmptyState icon="weather-night" title={t.noBoxes} text={t.noBoxesText} />}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 20 }}>
            <OfferCard offer={item} onPress={() => open(item)} />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 28,
    borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl,
  },
  locPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', marginTop: 14,
    backgroundColor: 'rgba(255,255,255,0.22)', paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill,
  },
  chips: { gap: 8, paddingHorizontal: 20, paddingVertical: 18 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, marginBottom: 12 },
});
