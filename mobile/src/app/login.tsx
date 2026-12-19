import { Link, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { useAuth } from '@/auth/AuthContext';
import { Button, colors, ErrorText, Input } from '@/components/ui';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    if (!email || !password) {
      setError('Enter email and password');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.replace('/');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
        <Text style={styles.logo}>🥖</Text>
        <Text style={styles.title}>Save good food</Text>
        <Text style={styles.subtitle}>End-of-day boxes from Bishkek bakeries and cafes</Text>

        <View style={styles.form}>
          <Input placeholder="Email" autoCapitalize="none" keyboardType="email-address"
                 value={email} onChangeText={setEmail} />
          <Input placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
          <ErrorText text={error} />
          <Button title="Log in" onPress={onSubmit} loading={loading} />
        </View>

        <Link href="/register" style={styles.link}>No account? Sign up</Link>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, justifyContent: 'center', padding: 24 },
  logo: { fontSize: 56, textAlign: 'center' },
  title: { fontSize: 28, fontWeight: '700', textAlign: 'center', color: colors.text, marginTop: 8 },
  subtitle: { fontSize: 15, textAlign: 'center', color: colors.muted, marginTop: 6, marginBottom: 32 },
  form: { gap: 12 },
  link: { marginTop: 24, textAlign: 'center', color: colors.primary, fontSize: 15 },
});
