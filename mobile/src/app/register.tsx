import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { Role, useAuth } from '@/auth/AuthContext';
import { Button, colors, ErrorText, Input } from '@/components/ui';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('BUYER');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    if (!name || !email || password.length < 6) {
      setError('Fill all fields, password at least 6 characters');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password, role);
      router.replace('/');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Create account</Text>

        <Text style={styles.label}>I want to</Text>
        <View style={styles.roles}>
          <RoleOption title="Buy food" emoji="🛍️" active={role === 'BUYER'} onPress={() => setRole('BUYER')} />
          <RoleOption title="Sell surplus" emoji="🏪" active={role === 'SELLER'} onPress={() => setRole('SELLER')} />
        </View>

        <View style={styles.form}>
          <Input placeholder={role === 'SELLER' ? 'Your name or business' : 'Your name'}
                 value={name} onChangeText={setName} />
          <Input placeholder="Email" autoCapitalize="none" keyboardType="email-address"
                 value={email} onChangeText={setEmail} />
          <Input placeholder="Password (min 6)" secureTextEntry value={password} onChangeText={setPassword} />
          <ErrorText text={error} />
          <Button title="Sign up" onPress={onSubmit} loading={loading} />
        </View>

        <Link href="/login" style={styles.link}>Already have an account? Log in</Link>
      </ScrollView>
    </SafeAreaView>
  );
}

function RoleOption(props: { title: string; emoji: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={props.onPress} style={[styles.role, props.active && styles.roleActive]}>
      <Text style={{ fontSize: 28 }}>{props.emoji}</Text>
      <Text style={[styles.roleText, props.active && { color: colors.primary }]}>{props.title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: 24, paddingTop: 48 },
  title: { fontSize: 28, fontWeight: '700', color: colors.text, marginBottom: 24 },
  label: { fontSize: 15, color: colors.muted, marginBottom: 8 },
  roles: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  role: {
    flex: 1, alignItems: 'center', paddingVertical: 16, borderRadius: 14,
    borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.white, gap: 6,
  },
  roleActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  roleText: { fontSize: 15, fontWeight: '600', color: colors.text },
  form: { gap: 12 },
  link: { marginTop: 24, textAlign: 'center', color: colors.primary, fontSize: 15 },
});
