import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { reservationsApi } from '@/api/endpoints';
import { useAuth } from '@/auth/AuthContext';
import { LANGS, useT } from '@/i18n';
import { som } from '@/lib/format';
import { colors, gradients, radius } from '@/theme';
import { Button, Card, Icon, IconName, Txt } from './ui';

export function ProfileView() {
  const { user, logout } = useAuth();
  const { t, lang, setLang } = useT();
  const seller = user?.role === 'SELLER';
  const [stats, setStats] = useState({ boxes: 0, saved: 0 });

  useFocusEffect(
    useCallback(() => {
      if (seller) return;
      reservationsApi.my().then((list) => {
        const done = list.filter((r) => r.status === 'PICKED_UP');
        setStats({ boxes: done.length, saved: done.reduce((s, r) => s + (r.minValue - r.price), 0) });
      }).catch(() => {});
    }, [seller]),
  );

  async function onLogout() {
    await logout();
    router.replace('/login');
  }

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: 40 }}>
      <LinearGradient colors={gradients.night} style={styles.header}>
        <SafeAreaView edges={['top']} style={{ alignItems: 'center', gap: 8 }}>
          <LinearGradient colors={gradients.sunset} style={styles.avatar}>
            <Txt v="h1" color={colors.white}>{user?.name?.charAt(0).toUpperCase()}</Txt>
          </LinearGradient>
          <Txt v="h1" color={colors.white}>{user?.name}</Txt>
          <Txt v="smallBold" color="rgba(255,255,255,0.7)">{seller ? t.sellerAccount : t.buyerAccount}</Txt>
        </SafeAreaView>
      </LinearGradient>

      <View style={{ padding: 20, gap: 16, marginTop: -36 }}>
        {!seller && (
          <Card style={{ gap: 14 }}>
            <Txt v="caption" color={colors.muted}>{t.impact}</Txt>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Stat icon="basket" color={colors.primary} value={String(stats.boxes)} label={t.boxesSaved} />
              <Stat icon="cash" color={colors.green} value={som(stats.saved, t)} label={t.moneySaved} />
              <Stat icon="leaf" color={colors.green} value={`${stats.boxes} ${t.kg}`} label={t.foodSaved} />
            </View>
            <Txt v="small" color={colors.muted}>{t.approx}</Txt>
          </Card>
        )}

        <Card style={{ gap: 12 }}>
          <View style={styles.rowTitle}>
            <Icon name="translate" size={20} color={colors.primary} />
            <Txt v="h3">{t.language}</Txt>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {LANGS.map((l) => (
              <Pressable key={l.key} onPress={() => setLang(l.key)}
                         style={[styles.lang, lang === l.key && styles.langActive]}>
                <Txt v="smallBold" color={lang === l.key ? colors.white : colors.ink}>{l.label}</Txt>
              </Pressable>
            ))}
          </View>
        </Card>

        <Card style={{ gap: 12 }}>
          <View style={styles.rowTitle}>
            <Icon name="lightbulb-on-outline" size={20} color={colors.primary} />
            <Txt v="h3">{t.howItWorks}</Txt>
          </View>
          {(seller ? t.sellerSteps : t.buyerSteps).map((s, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <View style={styles.num}><Txt v="smallBold" color={colors.primary}>{i + 1}</Txt></View>
              <Txt style={{ flex: 1 }}>{s}</Txt>
            </View>
          ))}
        </Card>

        <Button title={t.logout} variant="danger" icon="logout" onPress={onLogout} />
      </View>
    </ScrollView>
  );
}

function Stat({ icon, color, value, label }: { icon: IconName; color: string; value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Icon name={icon} size={22} color={color} />
      <Txt v="h3">{value}</Txt>
      <Txt v="small" color={colors.muted} style={{ textAlign: 'center' }}>{label}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 16, paddingBottom: 56, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  avatar: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  rowTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stat: { flex: 1, alignItems: 'center', gap: 4, backgroundColor: colors.background, borderRadius: radius.md, padding: 12 },
  lang: {
    flex: 1, alignItems: 'center', paddingVertical: 11, borderRadius: radius.pill,
    borderWidth: 1.5, borderColor: colors.border,
  },
  langActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  num: {
    width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primarySoft,
    alignItems: 'center', justifyContent: 'center',
  },
});
