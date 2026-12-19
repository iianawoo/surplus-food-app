import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { useAuth } from '@/auth/AuthContext';
import { Logo } from '@/components/Logo';
import { Button, ErrorText, Input, Txt } from '@/components/ui';
import { useT } from '@/i18n';
import { colors, fonts, gradients, radius } from '@/theme';

export default function LoginScreen() {
  const { login } = useAuth();
  const { t } = useT();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    if (!email || !password) return setError(t.enterEmailPassword);
    setError(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.replace('/');
    } catch (e) {
      setError(errorMessage(e, t));
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={gradients.sunsetSoft} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <SafeAreaView edges={['top']} style={{ alignItems: 'center', gap: 12 }}>
          <Logo size={150} />
          <Txt v="bodyBold" color={colors.brandBrown} style={{ textAlign: 'center', paddingHorizontal: 32 }}>{t.tagline}</Txt>
        </SafeAreaView>
      </LinearGradient>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.sheet} keyboardShouldPersistTaps="handled">
          <Txt v="h1">{t.welcomeBack}</Txt>
          <Input icon="email-outline" placeholder={t.email} autoCapitalize="none" keyboardType="email-address"
                 value={email} onChangeText={setEmail} />
          <Input icon="lock-outline" placeholder={t.password} secureTextEntry value={password} onChangeText={setPassword} />
          <ErrorText text={error} />
          <Button title={t.login} onPress={onSubmit} loading={loading} />
          <Link href="/register" style={styles.link}>{t.noAccount}</Link>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { paddingBottom: 56, paddingTop: 24, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  sheet: { padding: 24, gap: 14 },
  link: { textAlign: 'center', color: colors.primary, fontFamily: fonts.bold, fontSize: 15, marginTop: 6 },
});
