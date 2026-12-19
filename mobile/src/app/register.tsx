import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { Role, useAuth } from '@/auth/AuthContext';
import { Button, ErrorText, Icon, IconName, Input, Txt } from '@/components/ui';
import { useT } from '@/i18n';
import { colors, fonts, radius, shadow } from '@/theme';

export default function RegisterScreen() {
  const { register } = useAuth();
  const { t } = useT();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('BUYER');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    if (!name || !email || password.length < 6) return setError(t.fillAll);
    setError(null);
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password, role);
      router.replace('/');
    } catch (e) {
      setError(errorMessage(e, t));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Txt v="hero">{t.signup}</Txt>

        <Txt v="bodyBold" color={colors.muted}>{t.iWantTo}</Txt>
        <View style={styles.roles}>
          <RoleOption title={t.buyFood} icon="shopping-outline" active={role === 'BUYER'} onPress={() => setRole('BUYER')} />
          <RoleOption title={t.sellSurplus} icon="storefront-outline" active={role === 'SELLER'} onPress={() => setRole('SELLER')} />
        </View>

        <Input icon="account-outline" placeholder={role === 'SELLER' ? t.businessName : t.name}
               value={name} onChangeText={setName} />
        <Input icon="email-outline" placeholder={t.email} autoCapitalize="none" keyboardType="email-address"
               value={email} onChangeText={setEmail} />
        <Input icon="lock-outline" placeholder={t.password} secureTextEntry value={password} onChangeText={setPassword} />
        <ErrorText text={error} />
        <Button title={t.signup} onPress={onSubmit} loading={loading} />
        <Link href="/login" style={styles.link}>{t.haveAccount}</Link>
      </ScrollView>
    </SafeAreaView>
  );
}

function RoleOption(props: { title: string; icon: IconName; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={props.onPress} style={[styles.role, props.active && styles.roleActive]}>
      <View style={[styles.roleIcon, props.active && { backgroundColor: colors.primary }]}>
        <Icon name={props.icon} size={28} color={props.active ? colors.white : colors.primary} />
      </View>
      <Txt v="bodyBold">{props.title}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, paddingTop: 32, gap: 14 },
  roles: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  role: {
    flex: 1, alignItems: 'center', paddingVertical: 18, borderRadius: radius.lg, gap: 10,
    borderWidth: 2, borderColor: colors.border, backgroundColor: colors.white,
  },
  roleActive: { borderColor: colors.primary, ...shadow },
  roleIcon: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primarySoft,
    alignItems: 'center', justifyContent: 'center',
  },
  link: { textAlign: 'center', color: colors.primary, fontFamily: fonts.bold, fontSize: 15, marginTop: 6 },
});
